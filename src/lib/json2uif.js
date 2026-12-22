const iconv = require('iconv-lite');
const types = require('./types');

function resolveProfile(uifFormat) {
  if (uifFormat === 'legacy-no-sounds') {
    return { baseSounds: false, controlSounds: false };
  }
  if (uifFormat === 'legacy-control-sounds') {
    return { baseSounds: false, controlSounds: true };
  }
  return { baseSounds: true, controlSounds: true };
}

function toNumber(val) {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function toInt(val) {
  return toNumber(val) | 0;
}

module.exports = function (json, options) {
  const profile = resolveProfile(json && json.uifFormat);
  const encoding = options && options.encoding === 'euc-kr' ? 'euc-kr' : 'ascii';
  return base(json, 0, true, profile, encoding);
};

function base(data, depth, root, profile, encoding) {
  if (!data) throw new Error('invalid uif.json. depth: ' + depth);
  if (depth > 10) throw new Error('depth limit is 10, might not valid uif.json file. depth: ' + depth);

  let type = resolveType(data.type);
  let name = buildString(data.name || '', encoding);
  let childCount = data.children ? data.children.length : 0;
  if (childCount > 512) throw new Error('max child count is 512, probably not valid uif.json file. depth: ' + depth);

  let format = data.format != null
    ? toInt(data.format)
    : (data.extra != null ? 2 : (data.lineSpacing != null ? 1 : 0));
  if (format < 0 || format > 2) {
    throw new Error('invalid uif.json. unsupported format: ' + format + ', depth: ' + depth);
  }

  let manifest = buildInteger((childCount & 0xffff) + ((format & 0xffff) << 16));
  let children = [];

  for (let i = 0; i < childCount; i++) {
    children.unshift(base(data.children[i], depth + 1, false, profile, encoding));
  }

  let id = buildString(data.id || '', encoding);
  let x = toInt(data.x);
  let y = toInt(data.y);
  let width = toInt(data.width);
  let height = toInt(data.height);
  let position = buildRect({ left: x, top: y, right: x + width, bottom: y + height });

  let movX = toInt(data.mov_x);
  let movY = toInt(data.mov_y);
  let movWidth = toInt(data.mov_width);
  let movHeight = toInt(data.mov_height);
  let movement = buildRect({ left: movX, top: movY, right: movX + movWidth, bottom: movY + movHeight });

  let style = buildInteger(toInt(data.style));
  let reserved = buildInteger(toInt(data.reserved));
  let tooltip = buildString(data.tooltip || '', encoding);
  let sndOpen = profile.baseSounds ? buildString(data.sndOpen || '', encoding) : Buffer.alloc(0);
  let sndClose = profile.baseSounds ? buildString(data.sndClose || '', encoding) : Buffer.alloc(0);
  let extraShort = format >= 2 ? buildShort(toInt(data.extra)) : Buffer.alloc(0);

  let extra = Buffer.alloc(0);

  switch (type) {
    case types.IMAGE:
      extra = Buffer.concat([
        buildString(data.texture || '', encoding),
        buildFloatRect(data.crop),
        buildFloat(toNumber(data.animFrame)),
      ]);
      break;
    case types.BUTTON: {
      let clickX = toInt(data.click_x);
      let clickY = toInt(data.click_y);
      let clickWidth = toInt(data.click_width);
      let clickHeight = toInt(data.click_height);
      extra = Buffer.concat([
        buildRect({ left: clickX, top: clickY, right: clickX + clickWidth, bottom: clickY + clickHeight }),
        profile.controlSounds ? buildString(data.sndOn || '', encoding) : Buffer.alloc(0),
        profile.controlSounds ? buildString(data.sndClick || '', encoding) : Buffer.alloc(0)
      ]);
      break;
    }
    case types.STRING: {
      let color = Array.isArray(data.color) ? data.color : [255, 255, 255, 255];
      let lineSpacingBuf = format >= 1
        ? buildInteger(toInt(data.lineSpacing != null ? data.lineSpacing : data.unk))
        : Buffer.alloc(0);
      if (data.font) {
        extra = Buffer.concat([
          buildString(data.font || '', encoding),
          buildInteger(toInt(data.fontSize)),
          buildInteger(toInt(data.fontFlags)),
          buildBuffer([color[2] | 0, color[1] | 0, color[0] | 0, color[3] | 0]),
          buildString(data.text || '', encoding),
          lineSpacingBuf
        ]);
      } else {
        extra = Buffer.concat([
          buildString('', encoding),
          buildBuffer([color[2] | 0, color[1] | 0, color[0] | 0, color[3] | 0]),
          buildString(data.text || '', encoding),
          lineSpacingBuf
        ]);
      }
      break;
    }
    case types.AREA:
      extra = buildInteger(toInt(data.areaType));
      break;
    case types.LIST:
      if (data.font) {
        let color = Array.isArray(data.color) ? data.color : [255, 255, 255, 255];
        extra = Buffer.concat([
          buildString(data.font || '', encoding),
          buildInteger(toInt(data.fontSize)),
          buildBuffer([color[2] | 0, color[1] | 0, color[0] | 0, color[3] | 0]),
          buildInteger(toInt(data.fontBold)),
          buildInteger(toInt(data.fontItalic)),
        ]);
      } else {
        extra = buildString('', encoding);
      }
      break;
    case types.EDIT:
      extra = profile.controlSounds
        ? Buffer.concat([
          buildString(data.sndClick || '', encoding),
          buildString(data.sndTyping || '', encoding)
        ])
        : Buffer.alloc(0);
      break;
    case types.FLASH:
      extra = Buffer.concat([
        buildInteger(toInt(data.unk)),
        buildString(data.file || '', encoding),
        buildFloatRect(data.crop)
      ]);
      break;
    case types.STATIC:
      extra = profile.controlSounds ? buildString(data.sndClick || '', encoding) : Buffer.alloc(0);
      break;
  }

  return Buffer.concat([
    root ? Buffer.alloc(0) : buildInteger(type),
    name,
    manifest,
    Buffer.concat(children),
    id,
    position,
    movement,
    style,
    reserved,
    tooltip,
    sndOpen,
    sndClose,
    extraShort,
    extra
  ]);
}

function resolveType(type) {
  switch (type) {
    case 'base': return types.BASE;
    case 'image': return types.IMAGE;
    case 'button': return types.BUTTON;
    case 'string': return types.STRING;
    case 'progress': return types.PROGRESS;
    case 'trackbar': return types.TRACKBAR;
    case 'scrollbar': return types.SCROLLBAR;
    case 'area': return types.AREA;
    case 'list': return types.LIST;
    case 'edit': return types.EDIT;
    case 'flash': return types.FLASH;
    case 'static': return types.STATIC;
    case 'tree':
    case 'unk15': return types.TREE;
    case 'tree_node':
    case 'unk16': return types.TREE_NODE;
    case 'unk17': return types.UNK17;
    default: throw new Error('invalid uif.json. unknown type! ' + type);
  }
}

function buildInteger(val) {
  let buf = Buffer.allocUnsafe(4);
  buf.writeInt32LE(val | 0);
  return buf;
}

function buildShort(val) {
  let buf = Buffer.allocUnsafe(2);
  buf.writeUInt16LE(val & 0xffff);
  return buf;
}

function buildFloat(val) {
  let buf = Buffer.allocUnsafe(4);
  buf.writeFloatLE(toNumber(val));
  return buf;
}

function buildRect(rect) {
  if (!rect) throw new Error('invalid uif.json. rect expected but found null');

  let buf = Buffer.allocUnsafe(16);

  buf.writeInt32LE(rect.left | 0, 0);
  buf.writeInt32LE(rect.top | 0, 4);
  buf.writeInt32LE(rect.right | 0, 8);
  buf.writeInt32LE(rect.bottom | 0, 12);

  return buf;
}

function buildFloatRect(rect) {
  if (!rect) throw new Error('invalid uif.json. floatRect expected but found null');
  let buf = Buffer.allocUnsafe(16);

  buf.writeFloatLE(toNumber(rect.left), 0);
  buf.writeFloatLE(toNumber(rect.top), 4);
  buf.writeFloatLE(toNumber(rect.right), 8);
  buf.writeFloatLE(toNumber(rect.bottom), 12);

  return buf;
}

function buildString(str, encoding) {
  let text = str == null ? '' : String(str);
  let encoded = encoding === 'euc-kr'
    ? iconv.encode(text, 'cp949')
    : Buffer.from(text, 'ascii');
  if (encoded.length > 4096) {
    throw new Error('invalid uif.json. string is longer than 4096 (' + encoded.length + '), probably not valid uif file.');
  }
  return Buffer.concat([buildInteger(encoded.length), encoded]);
}

function buildBuffer(array) {
  return Buffer.from(array);
}
