const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const YTDLP_CMD = (process.env.YTDLP_PATH || '').trim();
const FFMPEG_PATH = (process.env.FFMPEG_PATH || '').trim();

let cachedHasFfmpeg = null;
function isFfmpegAvailable() {
  if (cachedHasFfmpeg !== null) return cachedHasFfmpeg;
  const bin = FFMPEG_PATH || 'ffmpeg';
  const check = spawnSync(bin, ['-version'], { windowsHide: true, stdio: 'ignore' });
  cachedHasFfmpeg = check.status === 0;
  return cachedHasFfmpeg;
}

function validateMediaUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL media wajib diisi.');
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Format URL tidak valid.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('URL harus menggunakan protokol http atau https.');
  }
  return parsed.toString();
}

function detectPlatformLabel(url) {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('tiktok.com')) return 'TikTok';
  if (lower.includes('instagram.com')) return 'Instagram';
  if (lower.includes('soundcloud.com') || lower.includes('music.youtube.com')) return 'Musik / Lagu';
  return 'Media Web';
}

function sanitizeFilename(name) {
  return String(name || 'media')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120) || 'media';
}

function runYtDlp(args, timeoutMs = 180000) {
  const candidates = YTDLP_CMD
    ? [{ cmd: YTDLP_CMD, prefix: [] }]
    : [
        { cmd: 'yt-dlp', prefix: [] },
        { cmd: 'python', prefix: ['-m', 'yt_dlp'] },
      ];

  const runCandidate = (index) =>
    new Promise((resolve, reject) => {
      const candidate = candidates[index];
      const ytDlpFlags = [
        '--js-runtimes',
        `node:${process.execPath}`,
        '--remote-components',
        'ejs:github',
      ];
      if (FFMPEG_PATH && isFfmpegAvailable()) {
        ytDlpFlags.push('--ffmpeg-location', FFMPEG_PATH);
      }
      const fullArgs = [...candidate.prefix, ...ytDlpFlags, ...args];

      const child = spawn(candidate.cmd, fullArgs, {
        windowsHide: true,
      });

      let stdout = '';
      let stderr = '';
      const timer = setTimeout(() => {
        child.kill();
        reject(new Error('Proses unduhan melebihi batas waktu.'));
      }, timeoutMs);

      child.stdout.on('data', (chunk) => {
        stdout += chunk.toString('utf8');
      });
      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString('utf8');
      });

      child.on('error', (err) => {
        clearTimeout(timer);
        if (err.code === 'ENOENT' && index + 1 < candidates.length) {
          resolve(runCandidate(index + 1));
          return;
        }
        reject(new Error('yt-dlp tidak ditemukan. Pastikan yt-dlp sudah terpasang di sistem atau atur YTDLP_PATH di .env.'));
      });

      child.on('close', (code) => {
        clearTimeout(timer);
        if (code !== 0) {
          const fallbackToNext =
            index + 1 < candidates.length &&
            /No module named|not recognized|cannot find/i.test(stderr);
          if (fallbackToNext) {
            resolve(runCandidate(index + 1));
            return;
          }
          const cleanErr = stderr.trim().split(/\r?\n/).filter(Boolean).pop() || `yt-dlp keluar dengan kode ${code}`;
          reject(new Error(cleanErr));
          return;
        }
        resolve({ stdout, stderr });
      });
    });

  return runCandidate(0);
}

async function getMediaInfo(rawUrl) {
  const url = validateMediaUrl(rawUrl);
  const { stdout } = await runYtDlp(
    ['--dump-single-json', '--no-playlist', '--no-warnings', '--skip-download', url],
    60000
  );
  const info = JSON.parse(stdout);
  return {
    ok: true,
    title: info.title || 'Media',
    thumbnail: info.thumbnail || '',
    duration: info.duration || 0,
    uploader: info.uploader || info.channel || info.creator || '',
    platform: info.extractor_key || detectPlatformLabel(url),
    webpageUrl: info.webpage_url || url,
  };
}

function buildVideoFormatSelector(quality, ffmpegReady) {
  if (!ffmpegReady) {
    // Tanpa ffmpeg, pakai format tunggal (sudah berisi video + audio dalam 1 file)
    if (quality === 'best') {
      return 'b[ext=mp4]/b';
    }
    const height = Number(quality) || 720;
    return `b[height<=${height}][ext=mp4]/b[ext=mp4]/b[height<=${height}]/b`;
  }

  if (quality === 'best') {
    return 'bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b';
  }
  const height = Number(quality) || 720;
  return `bv*[height<=${height}][ext=mp4]+ba[ext=m4a]/b[height<=${height}][ext=mp4]/bv*[height<=${height}]+ba/b[height<=${height}]/b`;
}

const AUDIO_MIME_MAP = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.opus': 'audio/opus',
  '.ogg': 'audio/ogg',
};

async function downloadMedia({ url: rawUrl, type, quality, res }) {
  const url = validateMediaUrl(rawUrl);
  const mode = type === 'audio' ? 'audio' : 'video';
  const ffmpegReady = isFfmpegAvailable();
  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'acak-dl-'));

  const cleanup = () => {
    fs.promises.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  };

  try {
    const outputTemplate = path.join(tempDir, '%(title).80B.%(ext)s');
    const args = ['--no-playlist', '--no-warnings', '-o', outputTemplate];

    if (mode === 'audio') {
      if (ffmpegReady) {
        args.push('-x', '--audio-format', 'mp3', '--audio-quality', '0');
      } else {
        // Tanpa ffmpeg, ambil stream audio asli (umumnya .m4a / .webm) tanpa konversi
        args.push('-f', 'ba[ext=m4a]/ba/b');
      }
    } else {
      args.push('-f', buildVideoFormatSelector(quality, ffmpegReady));
      if (ffmpegReady) {
        args.push('--merge-output-format', 'mp4');
      }
    }

    args.push(url);
    await runYtDlp(args, 300000);

    const files = await fs.promises.readdir(tempDir);
    if (files.length === 0) {
      throw new Error('File hasil unduhan tidak ditemukan.');
    }

    const fileName = files[0];
    const filePath = path.join(tempDir, fileName);
    const stat = await fs.promises.stat(filePath);
    const ext = path.extname(fileName).toLowerCase();
    const safeName = sanitizeFilename(path.basename(fileName, ext)) + ext;
    const contentType = AUDIO_MIME_MAP[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Content-Disposition': `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
      'Cache-Control': 'no-store',
    });

    const stream = fs.createReadStream(filePath);
    stream.on('close', cleanup);
    stream.on('error', cleanup);
    res.on('close', cleanup);
    stream.pipe(res);
  } catch (err) {
    cleanup();
    throw err;
  }
}

module.exports = {
  getMediaInfo,
  downloadMedia,
};

