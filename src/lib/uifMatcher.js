const path = require('path');

function normalizeUifStem(filePath) {
  const base = path.posix.basename(String(filePath || '').replace(/\\/g, '/'));
  let stem = base.replace(/\.uif$/i, '').toLowerCase();
  stem = stem.replace(/^\d+_/, '');
  stem = stem.replace(/_(us|en|tr|jp|kr|ch|tw|cn|de|fr)$/i, '');
  return stem;
}

function looseUifStem(filePath) {
  return normalizeUifStem(filePath).replace(/[_\-\s]+/g, '');
}

function folderRank(filePath, preferredFolder) {
  const norm = String(filePath || '').replace(/\\/g, '/').toLowerCase();
  const folder = norm.includes('/') ? norm.slice(0, norm.lastIndexOf('/')) : '';
  if (preferredFolder && folder === preferredFolder) return 0;
  if (folder === 'ui_us') return 1;
  if (folder === 'ui') return 2;
  if (folder === 'uif') return 3;
  return 4;
}

function findBestUifMatch(sourcePath, targetFiles) {
  if (!sourcePath || !Array.isArray(targetFiles) || !targetFiles.length) {
    return null;
  }

  const srcNorm = String(sourcePath).replace(/\\/g, '/').toLowerCase();
  const srcFolder = srcNorm.includes('/') ? srcNorm.slice(0, srcNorm.lastIndexOf('/')) : '';
  const srcBase = path.posix.basename(srcNorm);
  const srcStem = normalizeUifStem(srcNorm);
  const srcLoose = looseUifStem(srcNorm);

  // 1. Exact relative path (case-insensitive)
  const exact = targetFiles.find(
    (f) => f.replace(/\\/g, '/').toLowerCase() === srcNorm
  );
  if (exact) {
    return { file: exact, matchType: 'exact' };
  }

  // 2. Exact filename in any folder (e.g. UI_US/foo.uif <-> UI/foo.uif)
  const sameBase = targetFiles.filter(
    (f) => path.posix.basename(f.replace(/\\/g, '/')).toLowerCase() === srcBase
  );
  if (sameBase.length) {
    sameBase.sort(
      (a, b) =>
        folderRank(a, srcFolder) - folderRank(b, srcFolder) ||
        a.length - b.length
    );
    return { file: sameBase[0], matchType: 'filename' };
  }

  // 3. Same normalized stem (strips locale suffixes _us/_tr/_jp and version prefixes)
  const sameStem = targetFiles.filter(
    (f) => normalizeUifStem(f) === srcStem
  );
  if (sameStem.length) {
    sameStem.sort(
      (a, b) =>
        folderRank(a, srcFolder) - folderRank(b, srcFolder) ||
        a.length - b.length
    );
    return { file: sameStem[0], matchType: 'stem' };
  }

  // 4. Loose stem (ignores underscores/hyphens/spaces)
  if (srcLoose) {
    const sameLoose = targetFiles.filter(
      (f) => looseUifStem(f) === srcLoose
    );
    if (sameLoose.length) {
      sameLoose.sort(
        (a, b) =>
          folderRank(a, srcFolder) - folderRank(b, srcFolder) ||
          a.length - b.length
      );
      return { file: sameLoose[0], matchType: 'fuzzy' };
    }
  }

  return null;
}

module.exports = {
  findBestUifMatch,
  looseUifStem,
  normalizeUifStem
};
