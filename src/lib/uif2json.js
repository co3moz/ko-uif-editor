const types = require('./types');
const eucKrDecoder = new TextDecoder('euc-kr');

const PARSE_PROFILES = [
  { name: 'modern', baseSounds: true, controlSounds: true },
  { name: 'legacy-no-sounds', baseSounds: false, controlSounds: false },
  { name: 'legacy-control-sounds', baseSounds: false, controlSounds: true }
];

module.exports = function (buffer, options) {
  let encoding = options && options.encoding === 'euc-kr' ? 'euc-kr' : 'ascii';
  let errors = [];

  for (let profile of PARSE_PROFILES) {
    let buf = { buffer, offset: 0, encoding, profile };
    try {
      let data = base(buf, undefined, 10);
      if (buf.offset !== buffer.length) {
        throw new Error('unexpected trailing bytes: consumed ' + buf.offset + ' of ' + buffer.length + ' bytes');
      }

      let json = toJSON(data);
      if (profile.name !== 'modern') {
        json.uifFormat = profile.name;
      }
      return json;
    } catch (err) {
      errors.push(profile.name + ': ' + err.message);
    }
  }

  throw new Error('Failed to parse UIF file (' + errors.join(' | ') + ')');
};

module.exports.PARSE_PROFILES = PARSE_PROFILES;

function base(buf, type, depth) {
  if (!depth) throw new Error('depth limit is 10, might not valid uif file. offset: ' + buf.offset)
  let obj = {};
  obj.name = readString(buf);
  let childCount = readShort(buf);
  let format = readShort(buf);
  obj.type = type;
  if (format !== 0) {
    obj.format = format;
  }
  let children = childCount > 0 ? [] : undefined;

  if (childCount > 512) {
    throw new Error('childCount too large (' + childCount + '), probably not valid uif file. offset: ' + buf.offset);
  }

  if (format != 0 && format != 1 && format != 2) {
    throw new Error('unknown format? format:' + format + ' offset: ' + buf.offset);
  }

  for (let i = 0; i < childCount; i++) {
    let childType = readInteger(buf);
    children.unshift(base(buf, childType, depth - 1));
  }

  obj.id = readString(buf);
  let rect = readRect(buf);
  obj.x = rect.left;
  obj.y = rect.top;
  obj.width = rect.right - rect.left;
  obj.height = rect.bottom - rect.top;
  let movRect = readRect(buf);
  obj.mov_x = movRect.left;
  obj.mov_y = movRect.top;
  obj.mov_width = movRect.right - movRect.left;
  obj.mov_height = movRect.bottom - movRect.top;
  obj.style = readInteger(buf);
  obj.reserved = readInteger(buf);
  obj.tooltip = readString(buf);
  if (buf.profile.baseSounds) {
    obj.sndOpen = readString(buf);
    obj.sndClose = readString(buf);
  }
  if (format >= 2) {
    obj.extra = readShort(buf);
  }

  switch (type || 0) {
    case types.BASE:
      obj.type = 'base';
      break;
    case types.IMAGE:
      obj.type = 'image';
      obj.texture = readString(buf);
      obj.crop = readFloatRect(buf);
      obj.animFrame = readFloat(buf);
      break;
    case types.BUTTON: {
      obj.type = 'button';
      let clickRect = readRect(buf);
      obj.click_x = clickRect.left;
      obj.click_y = clickRect.top;
      obj.click_width = clickRect.right - clickRect.left;
      obj.click_height = clickRect.bottom - clickRect.top;
      if (buf.profile.controlSounds) {
        obj.sndOn = readString(buf);
        obj.sndClick = readString(buf);
      }
      break;
    }
    case types.STRING:
      obj.type = 'string';
      obj.font = readString(buf);
      if (obj.font) {
        obj.fontSize = readInteger(buf);
        obj.fontFlags = readInteger(buf);
      }
      obj.color = readArray(buf, 4);
      obj.text = readString(buf);
      if (format >= 1) {
        obj.lineSpacing = readInteger(buf);
      }

      obj.color = [obj.color[2], obj.color[1], obj.color[0], obj.color[3]]; // rgba
      break;
    case types.PROGRESS:
      obj.type = 'progress';
      break;
    case types.TRACKBAR:
      obj.type = 'trackbar';
      break;
    case types.SCROLLBAR:
      obj.type = 'scrollbar';
      break;

    case types.AREA:
      obj.type = 'area';
      obj.areaType = readInteger(buf);
      break;
    case types.LIST:
      obj.type = 'list';
      obj.font = readString(buf);
      if (obj.font) {
        obj.fontSize = readInteger(buf);
        obj.color = readArray(buf, 4);
        obj.fontBold = readInteger(buf);
        obj.fontItalic = readInteger(buf);

        obj.color = [obj.color[2], obj.color[1], obj.color[0], obj.color[3]]; // rgba
      }

      break;
    case types.EDIT:
      obj.type = 'edit';
      if (buf.profile.controlSounds) {
        obj.sndClick = readString(buf);
        obj.sndTyping = readString(buf);
      }
      break;
    case types.FLASH:
      obj.type = 'flash';
      obj.unk = readInteger(buf);
      obj.file = readString(buf);
      obj.crop = readFloatRect(buf);
      break;
    case types.STATIC:
      obj.type = 'static';
      if (buf.profile.controlSounds) {
        obj.sndClick = readString(buf);
      }
      break;
    case types.TREE:
      obj.type = 'tree';
      break;
    case types.TREE_NODE:
      obj.type = 'tree_node';
      break;
    case types.UNK17:
      obj.type = 'unk17';
      break;
    default:
      throw new Error('unknown type! type: ' + type + ', probably not valid uif file. offset: ' + buf.offset);
  }

  obj.children = children;

  return obj;
}

function readInteger(buf) {
  let value = buf.buffer.readUInt32LE(buf.offset);
  buf.offset += 4;
  return value;
}

function readFloat(buf) {
  let value = buf.buffer.readFloatLE(buf.offset);
  buf.offset += 4;
  return value;
}

function readShort(buf) {
  let value = buf.buffer.readUInt16LE(buf.offset);
  buf.offset += 2;
  return value;
}

function readRect(buf) {
  let value = { left: buf.buffer.readInt32LE(buf.offset), top: buf.buffer.readInt32LE(buf.offset + 4), right: buf.buffer.readInt32LE(buf.offset + 8), bottom: buf.buffer.readInt32LE(buf.offset + 12) };
  buf.offset += 16;
  return value;
}


function readFloatRect(buf) {
  let value = { left: buf.buffer.readFloatLE(buf.offset), top: buf.buffer.readFloatLE(buf.offset + 4), right: buf.buffer.readFloatLE(buf.offset + 8), bottom: buf.buffer.readFloatLE(buf.offset + 12) };
  buf.offset += 16;
  return value;
}

function readString(buf) {
  let length = readInteger(buf);
  if (length <= 0) return '';
  if (length > 4096) throw new Error('string is longer than 4096 ' + length + ', probably not valid uif file. offset: ' + buf.offset);
  let offset = buf.offset;
  if (offset + length > buf.buffer.length) {
    throw new Error('unexpected EOF reading string of length ' + length + ' at offset ' + offset);
  }
  buf.offset += length;
  let slice = buf.buffer.slice(offset, offset + length);
  if (buf.encoding === 'euc-kr') {
    return eucKrDecoder.decode(slice);
  }
  return slice.toString('ascii');
}

function readBuffer(buf, length) {
  let offset = buf.offset;
  if (offset + length > buf.buffer.length) {
    throw new Error('unexpected EOF reading buffer of length ' + length + ' at offset ' + offset);
  }
  buf.offset += length;
  return buf.buffer.slice(offset, offset + length);
}

function readArray(fd, length) {
  return Array.from(readBuffer(fd, length))
}

function toJSON(data) {
  pruneEmptyOnes(data);
  return data;
}

function pruneEmptyOnes(data) {
  if (!data) return;

  for (let key of Object.keys(data)) {
    if (data[key] == null || data[key] === '' || data[key] === 0) {
      delete data[key];
    }
  }

  if (data.children) {
    for (let child of data.children) {
      pruneEmptyOnes(child);
    }
  }
}



global.peek = function peek(buf, length, offset = 0) {
  offset += buf.offset;
  return Array.from(buf.buffer.slice(offset, offset + length));
}
