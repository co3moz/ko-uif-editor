/* eslint-env browser,jquery */
let view = document.querySelector("#view");
let picked;
let changed = false;
let lock = false;
let renderToken = 0;
let lastUploadedFile = null;
let resourceObj = {};
let resourceBlob = {};

let r = localStorage.getItem("resources");

if (r) {
  try {
    resourceObj = JSON.parse(r);

    for (let key in resourceObj) {
      resourceBlob[key] = generateBlobUrl(
        localStorage.getItem(resourceObj[key])
      );
      console.log("resource %s loaded", key);
    }
  } catch (e) {}
}

$("li.open").on("click", function () {
  $('input[type="file"]').click();
});

$("li.json").on("click", function () {
  $(".jsonDialog textarea").text(
    JSON.stringify(getJSON(window.data), null, "  ")
  );
  Metro.dialog.open(".jsonDialog");
});

$("li.resources").on("click", function () {
  if (!$(".window").length) {
    let body = Object.keys(resourceObj)
      .map(
        (key) => `<div class="row m-0">
    <div class="cell-5">
      ${key}
    </div>
    <div class="cell-5">
      <img src="${resourceBlob[key]}" alt="${key}" style="height: 64px; width: 64px;"/>
    </div>

    <div class="cell-2">
      <button class="button alert w-100 resource_remove" resource="${key}">Remove</button>
    </div>
  </div>`
      )
      .join("");

    Metro.window.create({
      draggable: true,
      width: 700,
      height: 400,
      icon: '<span class="mif-books"></span>',
      title: "Resources",
      btnMin: false,
      btnMax: false,
      closeAction: Metro.actions.REMOVE,
      resizable: false,
      place: "center",
      content: `<div class="p-2">
      <div class="row m-0">
        <div class="cell-5">
          <input class="resource_path" type="text" data-role="input" data-clear-button="false" placeholder="ui\\custom_file_location.dxt">
        </div>
        <div class="cell-5">
          <input class="resource_file" type="file" accept="image/*" data-role="file" placeholder="file" data-button-title="<span class='mif-folder'></span>">
        </div>

        <div class="cell-2">
          <button class="button primary w-100 resource_add">Add</button>
        </div>
      </div>
      <hr/>

      <div class="resource_list">
      ${body}
      </div>

    </div>`,
    });

    $(".window").on("click", ".resource_remove", (e) => {
      let $e = $(e.currentTarget);
      let resource = $e.attr("resource");
      let key = resourceObj[resource];

      delete resourceObj[resource];
      delete resourceBlob[resource];

      localStorage.setItem("resources", JSON.stringify(resourceObj));
      localStorage.removeItem(key);

      $e.parents(".row").remove();
      if (window.data) {
        UpdateAll(data);
      }
    });

    $(".window").on("click", ".resource_add", async (e) => {
      if (lock) return;
      lock = true;

      $(".resource_add").attr("disabled", true);

      try {
        let $path = $(".resource_path input");
        let $file = $(".resource_file input");

        let path = $path.val();
        if (!path) {
          throw new Error("Path is required. (eg: ui\\re_some_icon.dxt)");
        }

        if (!$file.val()) {
          throw new Error("File is required. (pick some image)");
        }

        if (resourceObj[path]) {
          throw new Error("This path is already used in another resource path");
        }

        let dataUrl = await generateDataUrl($file[0]);

        await checkDimensions(dataUrl);

        let name = Date.now();
        resourceObj[path] = name;
        localStorage.setItem("resources", JSON.stringify(resourceObj));
        localStorage.setItem(name, dataUrl);

        let blobURL = generateBlobUrl(dataUrl);

        resourceBlob[path] = blobURL;

        if (window.data) {
          await UpdateAll(data);
        }

        $(".resource_list").append(`<div class="row m-0">
        <div class="cell-5">
          ${path}
        </div>
        <div class="cell-5">
          <img src="${blobURL}" alt="${path}" style="width: 64px;"/>
        </div>
    
        <div class="cell-2">
          <button class="button alert w-100 resource_remove" resource="${path}">Remove</button>
        </div>
      </div>`);

        $path.val("");
        $file.val("");
        $file.parent().find("span.caption").text("");
      } catch (e) {
        Metro.toast.create("Error: " + e.message, null, 1000, "alert");
      } finally {
        $(".resource_add").attr("disabled", false);
        lock = false;
      }
    });
  }
});

$("li.new").on("click", function () {
  let _new = {
    type: "base",
    height: 559,
    width: 439,
    mov_x: 32,
    mov_y: 12,
    mov_width: 351,
    mov_height: 33,
    tail: [],
    children: [
      {
        type: "string",
        id: "str_name",
        x: 135,
        y: 27,
        width: 169,
        height: 20,
        style: 344981504,
        tail: [1, 0, 0],
        font: "1<82",
        fontSize: 10,
        fontFlags: 1,
        color: [237, 234, 114, 255],
        text: "Custom UIF",
      },
      {
        type: "button",
        id: "btn_close",
        x: 384,
        y: 12,
        width: 34,
        height: 33,
        style: 65536,
        tail: [1, 0, 0],
        click_x: 384,
        click_y: 12,
        click_width: 34,
        click_height: 33,
        children: [
          {
            type: "image",
            x: 384,
            y: 12,
            width: 34,
            height: 33,
            reserved: 3,
            tail: [1, 0, 0],
            texture: "ui\\re_page_state.dxt",
            crop: {
              left: 0.728515625,
              top: 0.791015625,
              right: 0.794921875,
              bottom: 0.85546875,
            },
            animFrame: 30,
          },
          {
            type: "image",
            x: 384,
            y: 12,
            width: 34,
            height: 33,
            reserved: 2,
            tail: [1, 0, 0],
            texture: "ui\\re_page_state.dxt",
            crop: {
              left: 0.591796875,
              top: 0.791015625,
              right: 0.658203125,
              bottom: 0.85546875,
            },
            animFrame: 30,
          },
          {
            type: "image",
            x: 384,
            y: 12,
            width: 34,
            height: 33,
            reserved: 1,
            tail: [1, 0, 0],
            texture: "ui\\re_page_state.dxt",
            crop: {
              left: 0.66015625,
              top: 0.791015625,
              right: 0.7265625,
              bottom: 0.85546875,
            },
            animFrame: 30,
          },
          {
            type: "image",
            x: 384,
            y: 12,
            width: 34,
            height: 33,
            tail: [1, 0, 0],
            texture: "ui\\re_page_state.dxt",
            crop: {
              left: 0.5234375,
              top: 0.791015625,
              right: 0.58984375,
              bottom: 0.85546875,
            },
            animFrame: 30,
          },
        ],
      },
      {
        type: "image",
        y: 480,
        width: 426,
        height: 77,
        tail: [1, 0, 0],
        texture: "ui\\re_auto_02.dxt",
        crop: {
          left: 0.00390625,
          top: 0.3203125,
          right: 0.8359375,
          bottom: 0.470703125,
        },
        animFrame: 30,
      },
      {
        type: "image",
        x: 3,
        width: 421,
        height: 481,
        tail: [1, 0, 0],
        texture: "ui\\re_auto_01.dxt",
        crop: {
          left: 0.0078125,
          top: 0.009765625,
          right: 0.830078125,
          bottom: 0.94921875,
        },
        animFrame: 30,
      },
    ],
  };

  lastUploadedFile = null;
  resetUifBrowserSelection();
  render(_new, "custom." + Date.now() + ".uif");

  loading(100);
});

$("li.close").on("click", function () {
  if (changed) {
    Metro.dialog.open(".closeDialog");
  } else {
    renderToken++;
    clearAllAnimTimers();
    clearSelectionOverlays();
    hidePropDiffTooltip();
    clearComparePanesContent();
    lastUploadedFile = null;
    resetUifBrowserSelection();
    window.data = null;
    window.selectedFile = null;
    picked = null;

    $("li.new").css({ display: "block" });
    $("li.open").css({ display: "block" });
    $("li.file_p").css({ display: "none" });
    $("span.file_p").text("");
    $("li.save").css({ display: "none" });
    $("li.json").css({ display: "none" });
    $("li.close").css({ display: "none" });
    $(".tree").empty();
    $("#view").empty();
    $(".controls").empty();

    // localStorage.removeItem('data');
    // localStorage.removeItem('selectedItem');
  }
});

$(".discard").on("click", function () {
  if ($(".closeDialog").hasClass("drop")) {
    $(".closeDialog").removeClass("drop");
    fileDrop();
    return;
  }

  renderToken++;
  clearAllAnimTimers();
  clearSelectionOverlays();
  hidePropDiffTooltip();
  clearComparePanesContent();
  lastUploadedFile = null;
  resetUifBrowserSelection();
  window.data = null;
  window.selectedFile = null;
  picked = null;

  $("li.new").css({ display: "block" });
  $("li.open").css({ display: "block" });
  $("li.file_p").css({ display: "none" });
  $("span.file_p").text("");
  $("li.save").css({ display: "none" });
  $("li.json").css({ display: "none" });
  $("li.close").css({ display: "none" });
  $(".tree").empty();
  $("#view").empty();
  $(".controls").empty();
  changed = false;

  // localStorage.removeItem('data');
  // localStorage.removeItem('selectedItem');
});

$(".discard-cancel").on("click", function () {
  $(".closeDialog").removeClass("drop");
});

$("li.save").on("click", function () {
  let json = JSON.stringify(getJSON(window.data));

  fetch("/json2uif?encoding=" + encodeURIComponent(getParseEncoding()), {
    method: "POST",
    body: json,
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then(async (response) => {
      if (!response.ok) {
        let errBody;
        try {
          errBody = await response.json();
        } catch (e) {
          errBody = { err: "Save failed (" + response.status + ")" };
        }
        throw errBody;
      }

      download(await response.blob(), String(selectedFile).split(/[\\/]/).pop());
    })
    .catch((err) => {
      Metro.toast.create(
        "Error: " + (err ? err.err || err.message : "Unknown"),
        null,
        5000,
        "alert"
      );
    });
});

function download(blob, filename) {
  var a = document.createElement("a");
  a.href = window.URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

function loadFile(file) {
  lastUploadedFile = file;
  loading(0, "uploading..");

  let formData = new FormData();
  formData.append("uif", file);

  fetch("/uif2json?encoding=" + encodeURIComponent(getParseEncoding()), {
    method: "POST",
    body: formData,
  })
    .then(async (response) => {
      loading(5, "parsing..");
      let data = await response.json();

      if (response.ok) {
        return data;
      }

      throw data;
    })
    .then(async (data) => {
      resetUifBrowserSelection();
      await render(data, file.name);

      loading(100);
    })
    .catch((err) => {
      Metro.toast.create(
        "Error: " + (err ? err.err || err.message : "Unknown"),
        null,
        5000,
        "alert"
      );
      loading(100);
    });
}

$('input[type="file"]').on("change", function () {
  let $this = $(this);

  if (this.files[0]) {
    loadFile(this.files[0]);
  }

  $this.val(null);
});

async function render(data, file, options) {
  options = options || {};
  const silent = !!options.silent;
  const token = options.token != null ? options.token : ++renderToken;

  window.total = count(data);
  window.loaded = 0;

  reverseChild(data);

  let div = await BuildView(data, token, silent);
  if (token !== renderToken || !div) {
    return;
  }

  clearAllAnimTimers();
  clearSelectionOverlays();
  hidePropDiffTooltip();
  window.data = data;
  window.selectedFile = file;
  changed = false;
  picked = null;
  // localStorage.setItem('data', JSON.stringify(data));
  // localStorage.setItem('selectedFile', selectedFile);

  $("li.open").css({ display: "none" });
  $("li.new").css({ display: "none" });
  $("li.file_p").css({ display: "block" });
  $("span.file_p").text(file);
  $("li.save").css({ display: "block" });
  $("li.json").css({ display: "block" });
  $("li.close").css({ display: "block" });

  $(".tree").empty();
  $(".controls").empty();

  reverseChild(data);

  BuildTree(data);

  reverseChild(data);

  if (!silent) {
    loading(95, "steady..");
  }

  $(".tree").data("treeview").options.onNodeClick = treeClick;

  view.innerHTML = "";
  view.appendChild(div);
  resetViewPan();
  syncComparePanesForPrimary(file);

  if (!silent) {
    loading(100);
  }
}

function findButtonContext(uif) {
  if (!uif) return null;
  if (uif.type == "button") {
    return { button: uif, stateImage: null };
  }
  let cur = uif;
  while (cur && cur.father) {
    if (cur.father.type == "button") {
      return {
        button: cur.father,
        stateImage: cur.type == "image" ? cur : null,
      };
    }
    cur = cur.father;
  }
  return null;
}

function getButtonStateKey(imgObj) {
  if (!imgObj) return "normal";
  if (imgObj.reserved == 1) return "down";
  if (imgObj.reserved == 2) return "hover";
  if (imgObj.reserved == 3) return "disable";
  return "normal";
}

function resolveButtonStateImage(btnObj, stateKey) {
  let { normal, down, up, disable } = getButtonStateImages(btnObj);
  if (stateKey == "down") return down;
  if (stateKey == "hover") return up;
  if (stateKey == "disable") return disable;
  return normal;
}

function setButtonLockedState(btnObj, stateKey, skipSync) {
  if (!btnObj || !btnObj.div) return;
  btnObj.div._lockedState = stateKey || null;
  if (stateKey) {
    showButtonState(btnObj, resolveButtonStateImage(btnObj, stateKey));
  } else {
    showButtonState(btnObj, getButtonStateImages(btnObj).normal);
  }
  if (!skipSync) {
    for (let root of getOtherPaneRoots(btnObj)) {
      let match = findMatchingNodeInTree(btnObj, root);
      if (match && match.div) {
        setButtonLockedState(match, stateKey, true);
      }
    }
  }
}

function findAnimatedImageContext(uif) {
  if (!uif) return null;
  let cur = uif;
  while (cur && cur.father) {
    if (
      cur.father.type == "image" &&
      (castToNumber(cur.father.style) & 0x10000) !== 0 &&
      cur.type == "image"
    ) {
      return { parent: cur.father, frame: cur };
    }
    cur = cur.father;
  }
  return null;
}

function getAnimatedFrames(imgObj) {
  if (!imgObj || imgObj.type != "image") return [];
  if ((castToNumber(imgObj.style) & 0x10000) === 0) return [];
  return (imgObj.children || []).filter((x) => x.type == "image");
}

const activeAnimTimers = new Set();

function stopImageAnimation(imgObj, skipSync) {
  if (!imgObj || !imgObj.div) return;
  if (imgObj.div._animTimer) {
    clearInterval(imgObj.div._animTimer);
    activeAnimTimers.delete(imgObj.div._animTimer);
    imgObj.div._animTimer = null;
  }
  if (!skipSync) {
    for (let root of getOtherPaneRoots(imgObj)) {
      let match = findMatchingNodeInTree(imgObj, root);
      if (match && match.div) {
        stopImageAnimation(match, true);
      }
    }
  }
}

function stopAnimTimersInTree(root) {
  if (!root) return;
  let stack = [root];
  while (stack.length) {
    let cur = stack.pop();
    if (cur.div && cur.div._animTimer) {
      clearInterval(cur.div._animTimer);
      activeAnimTimers.delete(cur.div._animTimer);
      cur.div._animTimer = null;
    }
    if (cur.children && cur.children.length) {
      for (let i = 0; i < cur.children.length; i++) {
        stack.push(cur.children[i]);
      }
    }
  }
}

function clearAllAnimTimers() {
  for (let t of activeAnimTimers) {
    clearInterval(t);
  }
  activeAnimTimers.clear();
}

function showAnimatedFrame(imgObj, index, skipSync) {
  if (!imgObj || !imgObj.div) return;
  let frames = getAnimatedFrames(imgObj);
  if (!frames.length) return;
  let wrapped = ((index % frames.length) + frames.length) % frames.length;
  imgObj.div._animIndex = wrapped;
  for (let i = 0; i < frames.length; i++) {
    if (frames[i].div) {
      frames[i].div.style.display = i === wrapped ? "" : "none";
    }
  }
  if (!skipSync) {
    for (let root of getOtherPaneRoots(imgObj)) {
      let match = findMatchingNodeInTree(imgObj, root);
      if (match && match.div && getAnimatedFrames(match).length) {
        showAnimatedFrame(match, index, true);
      }
    }
  }
}

function startImageAnimation(imgObj, skipSync) {
  if (!imgObj || !imgObj.div) return;
  let frames = getAnimatedFrames(imgObj);
  if (!frames.length) return;
  stopImageAnimation(imgObj, skipSync);

  let fps = Math.max(0.5, castToNumber(imgObj.animFrame) || 6);
  let intervalMs = Math.max(16, Math.round(1000 / fps));

  if (!skipSync) {
    for (let root of getOtherPaneRoots(imgObj)) {
      let match = findMatchingNodeInTree(imgObj, root);
      if (!match || !match.div || !getAnimatedFrames(match).length) continue;
      let matchFps = Math.max(0.5, castToNumber(match.animFrame) || 6);
      if (Math.abs(matchFps - fps) >= 0.01) {
        startImageAnimation(match, true);
      }
    }
  }

  let timer = setInterval(() => {
    let curFrames = getAnimatedFrames(imgObj);
    if (!curFrames.length || !imgObj.div) {
      stopImageAnimation(imgObj, skipSync);
      return;
    }
    let nextIdx = (imgObj.div._animIndex || 0) + 1;
    showAnimatedFrame(imgObj, nextIdx, true);
    if (!skipSync) {
      for (let root of getOtherPaneRoots(imgObj)) {
        let match = findMatchingNodeInTree(imgObj, root);
        if (
          match &&
          match.div &&
          !match.div._animTimer &&
          getAnimatedFrames(match).length
        ) {
          showAnimatedFrame(match, nextIdx, true);
        }
      }
    }
    if (picked && picked.uif === imgObj) {
      $(".controls .anim-frame-label").text(
        `Frame ${(imgObj.div._animIndex || 0) + 1} / ${curFrames.length}`
      );
    }
  }, intervalMs);

  imgObj.div._animTimer = timer;
  activeAnimTimers.add(timer);
}

function setupAnimatedImage(imgObj) {
  if (!imgObj || !imgObj.div) return;
  let frames = getAnimatedFrames(imgObj);
  let childImages = (imgObj.children || []).filter((x) => x.type == "image");
  if (!frames.length) {
    stopImageAnimation(imgObj, true);
    for (let c of childImages) {
      if (c.div) c.div.style.display = "";
    }
    return;
  }
  let idx = imgObj.div._animIndex != null ? imgObj.div._animIndex : 0;
  showAnimatedFrame(imgObj, idx, true);
}

function applyProgressPreview(progObj, pct, skipSync) {
  if (!progObj || !progObj.div) return;
  let clamped = Math.max(0, Math.min(100, castToNumber(pct)));
  progObj.div._progressPreview = clamped;
  let ratio = clamped / 100;
  let fg = (progObj.children || []).find(
    (c) => c.type == "image" && c.reserved == 1
  );
  if (fg && fg.div) {
    fg.div.style.width = castToNumber(fg.width) * ratio + "px";
  }
  if (!skipSync) {
    for (let root of getOtherPaneRoots(progObj)) {
      let match = findMatchingNodeInTree(progObj, root);
      if (match && match.div) {
        applyProgressPreview(match, clamped, true);
      }
    }
  }
}

function setupTrackBarOrder(trackObj) {
  if (!trackObj || !trackObj.children) return;
  let images = trackObj.children.filter((c) => c.type == "image");
  if (!images.length) return;
  let thumb = images.find((c) => c.reserved == 1) || images[0];
  for (let img of images) {
    if (img.div) {
      img.div.style.zIndex = img === thumb ? "2" : "1";
    }
  }
}

function clearSelectionOverlays() {
  $("#view-panes .uif-rect-overlay").remove();
}

function appendSelectionOverlaysToView(targetViewEl, rootData, targetUif) {
  if (!targetViewEl || !rootData || !targetUif) return;

  let rootX = castToNumber(rootData.x);
  let rootY = castToNumber(rootData.y);

  let movW = castToNumber(targetUif.mov_width);
  let movH = castToNumber(targetUif.mov_height);
  if (movW > 0 && movH > 0) {
    let movEl = document.createElement("div");
    movEl.className = "uif-rect-overlay movable";
    movEl.setAttribute("data-label", `movable (${movW}x${movH})`);
    movEl.style.left = castToNumber(targetUif.mov_x) - rootX + "px";
    movEl.style.top = castToNumber(targetUif.mov_y) - rootY + "px";
    movEl.style.width = movW + "px";
    movEl.style.height = movH + "px";
    targetViewEl.appendChild(movEl);
  }

  if (targetUif.type == "button") {
    let clickW = castToNumber(targetUif.click_width);
    let clickH = castToNumber(targetUif.click_height);
    if (clickW > 0 && clickH > 0) {
      let clickEl = document.createElement("div");
      clickEl.className = "uif-rect-overlay click";
      clickEl.setAttribute("data-label", `click (${clickW}x${clickH})`);
      clickEl.style.left = castToNumber(targetUif.click_x) - rootX + "px";
      clickEl.style.top = castToNumber(targetUif.click_y) - rootY + "px";
      clickEl.style.width = clickW + "px";
      clickEl.style.height = clickH + "px";
      targetViewEl.appendChild(clickEl);
    }
  }
}

function renderSelectionOverlays(uif) {
  clearSelectionOverlays();
  if (!uif || !window.data || !view) return;
  appendSelectionOverlaysToView(view, window.data, uif);

  if (compareEnabled && comparePanes.length) {
    for (let pane of comparePanes) {
      if (!pane.viewData || !pane.viewEl) continue;
      let match = findMatchingNodeInTree(uif, pane.viewData, {
        allowCrossType: true,
      });
      if (match) {
        appendSelectionOverlaysToView(pane.viewEl, pane.viewData, match);
      }
    }
  }
}

function formatCropPixelsInfo(uif) {
  if (!uif || uif.type != "image" || !uif.div || !uif.div._textureSize || !uif.crop) {
    return "";
  }
  let { width: tw, height: th } = uif.div._textureSize;
  let l = Math.round(castToNumber(uif.crop.left) * tw);
  let t = Math.round(castToNumber(uif.crop.top) * th);
  let r = Math.round(castToNumber(uif.crop.right) * tw);
  let b = Math.round(castToNumber(uif.crop.bottom) * th);
  return `Tex ${tw}×${th} | px: L ${l}, T ${t}, R ${r}, B ${b} (${r - l}×${b - t})`;
}

function treeClick(item) {
  hidePropDiffTooltip();
  picked = item.children(".caption")[0];
  if (!picked || !picked.uif) {
    return;
  }

  let btnCtx = findButtonContext(picked.uif);
  if (btnCtx && btnCtx.stateImage && btnCtx.button.div) {
    let key = getButtonStateKey(btnCtx.stateImage);
    if (key !== "normal" || btnCtx.button.div._lockedState) {
      setButtonLockedState(btnCtx.button, key);
    } else {
      showButtonState(btnCtx.button, btnCtx.stateImage);
      applyButtonHoverStateToOthers(btnCtx.button, "normal");
    }
  }

  let animCtx = findAnimatedImageContext(picked.uif);
  if (animCtx) {
    let frames = getAnimatedFrames(animCtx.parent);
    let idx = frames.indexOf(animCtx.frame);
    if (idx >= 0) {
      stopImageAnimation(animCtx.parent);
      showAnimatedFrame(animCtx.parent, idx);
    }
  }

  $("[uif]").removeClass("picked");
  if (picked.div) {
    $(picked.div).addClass("picked");
  } else {
    let s = picked.father;
    while (s) {
      if (s.div) {
        $(s.div).addClass("picked");
        break;
      }

      s = s.father;
    }
  }
  for (let root of getComparePaneRoots()) {
    let match = findMatchingNodeInTree(picked.uif, root, {
      allowCrossType: true,
    });
    if (match && match.div) {
      $(match.div).addClass("picked");
    }
  }

  let uif = picked.uif;
  renderSelectionOverlays(uif);
  let rows = [];

  if (uif.type == "button") {
    let stateImgs = getButtonStateImages(uif);
    if (stateImgs.images.length) {
      let locked = (uif.div && uif.div._lockedState) || "auto";
      let stateDefs = [
        { key: "auto", label: "Auto", exists: true, title: "Interactive hover/click preview" },
        { key: "normal", label: "Normal", exists: !!stateImgs.normal },
        { key: "hover", label: "Hover", exists: !!stateImgs.up },
        { key: "down", label: "Down", exists: !!stateImgs.down },
        { key: "disable", label: "Disable", exists: !!stateImgs.disable },
      ];
      let stateBtns = stateDefs
        .map((s) => {
          let cls = locked === s.key ? "primary" : "secondary";
          let disabledAttr = s.exists ? "" : " disabled";
          let titleAttr = s.title
            ? ` title="${s.title}"`
            : s.exists
            ? ` title="Preview ${s.label} state"`
            : ` title="${s.label} state not defined"`;
          return `<button type="button" class="button small ${cls} btn-state-btn" data-state="${s.key}"${disabledAttr}${titleAttr}>${s.label}</button>`;
        })
        .join("");

      rows.push(`<div class="frame active frame-states">
      <div class="heading">states</div>
      <div class="content">
        <div class="p-2">
          <div class="btn-state-group">
            ${stateBtns}
          </div>
        </div>
      </div>
    </div>`);
    }
  }

  if (uif.type == "image") {
    let animFrames = getAnimatedFrames(uif);
    if (animFrames.length) {
      let curIdx = (uif.div && uif.div._animIndex) || 0;
      let playing = !!(uif.div && uif.div._animTimer);
      rows.push(`<div class="frame active frame-states">
      <div class="heading">animation</div>
      <div class="content">
        <div class="p-2">
          <div class="anim-controls">
            <button type="button" class="button small ${playing ? "primary" : "secondary"} anim-play-btn">${playing ? "Pause" : "Play"}</button>
            <button type="button" class="button small secondary anim-prev-btn" title="Previous frame">◀</button>
            <button type="button" class="button small secondary anim-next-btn" title="Next frame">▶</button>
            <span class="anim-frame-label">Frame ${curIdx + 1} / ${animFrames.length}</span>
          </div>
        </div>
      </div>
    </div>`);
    }
  }

  if (uif.type == "progress") {
    let curPct =
      uif.div && uif.div._progressPreview != null
        ? uif.div._progressPreview
        : 100;
    rows.push(`<div class="frame active frame-states">
      <div class="heading">progress preview</div>
      <div class="content">
        <div class="p-2">
          <div class="progress-preview-row">
            <input type="range" class="progress-preview-slider" min="0" max="100" value="${curPct}" />
            <span class="progress-preview-val">${curPct}%</span>
          </div>
        </div>
      </div>
    </div>`);
  }

  let cat = [
    {
      category: "basics",
      children: [
        { key: "type", type: "text", readonly: true },
        { key: "name", type: "text" },
        { key: "id", type: "text" },
      ],
    },
    {
      category: "position",
      children: [
        { key: "x", type: "number" },
        { key: "y", type: "number" },
        { key: "width", type: "number" },
        { key: "height", type: "number" },
        { key: "mov_x", type: "number", caption: "movable x" },
        { key: "mov_y", type: "number", caption: "movable y" },
        { key: "mov_width", type: "number", caption: "movable width" },
        { key: "mov_height", type: "number", caption: "movable height" },
      ],
    },
    {
      category: "others",
      children: [
        { key: "style", type: "number", caption: "raw style" },
        { key: "reserved", type: "number" },
        { key: "tooltip", type: "text" },
        { key: "sndOpen", type: "text", caption: "sound open" },
        { key: "sndClose", type: "text", caption: "sound close" },
      ],
    },
  ];

  if (uif.type == "image") {
    cat.push({
      category: uif.type,
      children: [
        { key: "style", type: "bitflag", bit: 0x10000, caption: "animate" },
        { key: "texture", type: "text", caption: "texture file" },
        { key: "crop.left", type: "number", step: "any", caption: "crop left" },
        { key: "crop.top", type: "number", step: "any", caption: "crop top" },
        { key: "crop.right", type: "number", step: "any", caption: "crop right" },
        { key: "crop.bottom", type: "number", step: "any", caption: "crop bottom" },
        { key: "animFrame", type: "number", step: "any" },
      ],
      footerHtml: () => {
        let info = formatCropPixelsInfo(uif);
        return `<div class="crop-px-info" style="display: ${info ? "block" : "none"}">${info}</div>
        <button type="button" class="button small primary w-100 mt-2 open-crop-helper" title="Open visual texture crop picker">
          <span class="mif-crop"></span> Crop Helper
        </button>`;
      },
    });
  } else if (uif.type == "button") {
    cat.push({
      category: uif.type,
      children: [
        {
          key: "style",
          type: "bitselect",
          caption: "button kind",
          mask: 0x30000,
          options: [
            { value: 0, label: "Normal (0)" },
            { value: 0x10000, label: "Push (0x10000)" },
            { value: 0x20000, label: "Check (0x20000)" },
          ],
        },
        { key: "click_x", type: "number", caption: "click x" },
        { key: "click_y", type: "number", caption: "click y" },
        { key: "click_width", type: "number", caption: "click width" },
        { key: "click_height", type: "number", caption: "click height" },
        { key: "sndOn", type: "text", caption: "sound hover" },
        { key: "sndClick", type: "text", caption: "sound click" },
      ],
    });
  } else if (uif.type == "string") {
    cat.push({
      category: uif.type,
      children: [
        { key: "text", type: "text" },
        { key: "font", type: "text" },
        { key: "fontSize", type: "number" },
        { key: "fontFlags", type: "bitflag", bit: 1, caption: "bold" },
        { key: "fontFlags", type: "number" },
        { key: "style", type: "bitflag", bit: 0x00100000, caption: "single line" },
        {
          key: "style",
          type: "bitselect",
          caption: "h-align",
          mask: 0x00e00000,
          options: [
            { value: 0x00200000, label: "Left" },
            { value: 0x00800000, label: "Center" },
            { value: 0x00400000, label: "Right" },
          ],
          fallbackValue: 0x00200000,
        },
        {
          key: "style",
          type: "bitselect",
          caption: "v-align",
          mask: 0x07000000,
          options: [
            { value: 0x01000000, label: "Top" },
            { value: 0x04000000, label: "Middle" },
            { value: 0x02000000, label: "Bottom" },
          ],
          fallbackValue: 0x01000000,
        },
        { key: "style", type: "bitflag", bit: 0x08000000, caption: "shadow" },
        { key: "lineSpacing", type: "number", caption: "line spacing" },
        { key: "color", type: "color" },
      ],
    });
  } else if (uif.type == "edit") {
    cat.push({
      category: uif.type,
      children: [
        { key: "style", type: "bitflag", bit: 0x10000000, caption: "password" },
        { key: "style", type: "bitflag", bit: 0x80000000, caption: "multi-line" },
        { key: "sndClick", type: "text", caption: "sound click" },
        { key: "sndTyping", type: "text", caption: "sound typing" },
      ],
    });
  } else if (uif.type == "list") {
    cat.push({
      category: uif.type,
      children: [
        { key: "font", type: "text" },
        { key: "fontSize", type: "number" },
        { key: "fontBold", type: "number", caption: "font bold" },
        { key: "fontItalic", type: "number", caption: "font italic" },
        { key: "color", type: "color" },
      ],
    });
  } else if (uif.type == "static") {
    cat.push({
      category: uif.type,
      children: [{ key: "sndClick", type: "text", caption: "sound click" }],
    });
  } else if (uif.type == "area") {
    cat.push({
      category: uif.type,
      children: [{ key: "areaType", type: "number" }],
    });
  }

  for (let p of cat) {
    let lrows = [];

    for (let pick of p.children) {
      if (pick.type == "number") {
        let stepAttr = pick.step ? ` step="${pick.step}"` : "";
        let rawNum = access(uif, pick.key);
        lrows.push(`<div class="row" style="margin: 0">
      <div class="cell-5" style="line-height: 40px">${
        pick.caption || pick.key
      }</div>
      <div class="cell-7">
        <input type="number" class="mt-1"${stepAttr} value="${
          rawNum != null ? rawNum : "0"
        }" key="${pick.key}">
      </div>
    </div>`);
      } else if (pick.type == "text") {
        let rawVal = access(uif, pick.key);
        let strVal = rawVal == null ? "" : String(rawVal);
        let wsWarnHtml =
          pick.key == "text"
            ? `<div class="ws-warning" style="display: ${
                /^\s|\s$/.test(strVal) ? "block" : "none"
              }">${formatEdgeWhitespaceHint(strVal)}</div>`
            : "";
        lrows.push(`<div class="row" style="margin: 0">
      <div class="cell-5" style="line-height: 40px">${
        pick.caption || pick.key
      }</div>
      <div class="cell-7">
        <input type="text" class="mt-1" value="${escapeHtmlAttr(strVal)}" ${
          pick.readonly ? " readonly" : ""
        } key="${pick.key}">${wsWarnHtml}
      </div>
    </div>`);
      } else if (pick.type == "bitflag") {
        let flags = castToNumber(access(uif, pick.key)) >>> 0;
        let checkedAttr = (flags & (pick.bit >>> 0)) !== 0 ? " checked" : "";
        lrows.push(`<div class="row" style="margin: 0">
      <div class="cell-5" style="line-height: 40px">${
        pick.caption || pick.key
      }</div>
      <div class="cell-7" style="line-height: 40px">
        <input type="checkbox" class="prop-checkbox" key="${pick.key}" data-bit="${pick.bit >>> 0}"${checkedAttr}>
      </div>
    </div>`);
      } else if (pick.type == "bitselect") {
        let flags = castToNumber(access(uif, pick.key)) >>> 0;
        let masked = (flags & (pick.mask >>> 0)) >>> 0;
        let matched = pick.options.some((o) => (o.value >>> 0) === masked);
        let selectedVal = matched
          ? masked
          : (pick.fallbackValue != null ? pick.fallbackValue : pick.options[0].value) >>> 0;
        let optsHtml = pick.options
          .map(
            (o) =>
              `<option value="${o.value >>> 0}"${
                (o.value >>> 0) === selectedVal ? " selected" : ""
              }>${o.label}</option>`
          )
          .join("");
        lrows.push(`<div class="row" style="margin: 0">
      <div class="cell-5" style="line-height: 40px">${
        pick.caption || pick.key
      }</div>
      <div class="cell-7">
        <select class="prop-select" key="${pick.key}" data-mask="${pick.mask >>> 0}">${optsHtml}</select>
      </div>
    </div>`);
      } else if (pick.type == "color") {
        let color = access(uif, pick.key) || [255, 255, 255, 255];
        /* eslint-disable no-undef */
        lrows.push(`<div class="row" style="margin: 0">
      <div class="cell-5" style="line-height: 40px">${
        pick.caption || pick.key
      }</div>
      <div class="cell-7">
      <input type="color" class="mt-1" value="${Metro.colors.rgb2hex({
        r: color[0],
        g: color[1],
        b: color[2],
      })}" key="${pick.key}">
      </div>
      </div>`);
        /* eslint-enable no-undef */
      }
    }

    let footer = p.footerHtml ? p.footerHtml() : "";
    rows.push(`<div class="frame active" data-category="${escapeHtmlAttr(p.category)}">
      <div class="heading"><span class="heading-title">${p.category}</span></div>
      <div class="content">
        <div class="p-2">
          <div class="grid">
            ${lrows.join("")}
            ${footer}
          </div>
        </div>
      </div>
    </div>`);
  }

  $(".controls").html(
    `<div data-one-frame="false" data-show-active="false" data-duration="0">${rows.join(
      ""
    )}</div>`
  );
  if (uif.type == "button") {
    $(".controls")
      .find(".btn-state-btn")
      .on("click", function () {
        let state = this.getAttribute("data-state");
        setButtonLockedState(uif, state === "auto" ? null : state);
        $(".controls")
          .find(".btn-state-btn")
          .removeClass("primary")
          .addClass("secondary");
        $(this).removeClass("secondary").addClass("primary");
      });
  }
  if (uif.type == "image") {
    $(".controls .open-crop-helper").on("click", function () {
      openCropHelper(uif);
    });
  }
  if (uif.type == "image" && getAnimatedFrames(uif).length) {
    let updateAnimUi = () => {
      let frames = getAnimatedFrames(uif);
      let idx = (uif.div && uif.div._animIndex) || 0;
      let playing = !!(uif.div && uif.div._animTimer);
      $(".controls .anim-frame-label").text(
        `Frame ${idx + 1} / ${frames.length}`
      );
      $(".controls .anim-play-btn")
        .text(playing ? "Pause" : "Play")
        .toggleClass("primary", playing)
        .toggleClass("secondary", !playing);
    };
    $(".controls .anim-prev-btn").on("click", function () {
      stopImageAnimation(uif);
      showAnimatedFrame(uif, ((uif.div && uif.div._animIndex) || 0) - 1);
      updateAnimUi();
    });
    $(".controls .anim-next-btn").on("click", function () {
      stopImageAnimation(uif);
      showAnimatedFrame(uif, ((uif.div && uif.div._animIndex) || 0) + 1);
      updateAnimUi();
    });
    $(".controls .anim-play-btn").on("click", function () {
      if (uif.div && uif.div._animTimer) {
        stopImageAnimation(uif);
      } else {
        startImageAnimation(uif);
      }
      updateAnimUi();
    });
  }
  if (uif.type == "progress") {
    $(".controls .progress-preview-slider").on("input change", function () {
      let val = Number(this.value) || 0;
      $(".controls .progress-preview-val").text(val + "%");
      applyProgressPreview(uif, val);
    });
  }

  function syncBitControlsForKey(key, rawVal) {
    let unsignedVal = castToNumber(rawVal) >>> 0;
    $('.controls input[type="number"][key="' + key + '"]').val(unsignedVal);
    $('.controls input[type="checkbox"][key="' + key + '"][data-bit]').each(
      function () {
        let bit = Number(this.getAttribute("data-bit")) >>> 0;
        this.checked = (unsignedVal & bit) !== 0;
      }
    );
    $('.controls select[key="' + key + '"][data-mask]').each(function () {
      let mask = Number(this.getAttribute("data-mask")) >>> 0;
      let masked = (unsignedVal & mask) >>> 0;
      if ($(this).find('option[value="' + masked + '"]').length) {
        this.value = String(masked);
      }
    });
  }

  $(".controls")
    .find("select[key]")
    .on("change", async function () {
      let key = this.getAttribute("key");
      let mask = Number(this.getAttribute("data-mask")) >>> 0;
      let val = Number(this.value) >>> 0;
      let current = castToNumber(access(picked.uif, key)) >>> 0;
      let next = ((current & ~mask) | (val & mask)) >>> 0;
      accessAndSet(picked.uif, key, next);
      syncBitControlsForKey(key, next);
      await UpdateAll(data);
      renderSelectionOverlays(picked.uif);
      refreshAllCompareDiffs();
      changed = true;
    });

  $(".controls")
    .find("input[key]")
    .on("change", async function (e) {
      let type = this.getAttribute("type");
      let key = this.getAttribute("key");

      if (type == "color") {
        let data = $(this).spectrum("get").toRgb();
        accessAndSet(picked.uif, key, [
          data.r,
          data.g,
          data.b,
          (data.a * 255) >> 0,
        ]);
      } else if (type == "checkbox" && this.hasAttribute("data-bit")) {
        let bit = Number(this.getAttribute("data-bit")) >>> 0;
        let current = castToNumber(access(picked.uif, key)) >>> 0;
        let next = (this.checked ? current | bit : current & ~bit) >>> 0;
        accessAndSet(picked.uif, key, next);
        syncBitControlsForKey(key, next);
      } else if (type == "number") {
        let num = Number(this.value);
        let safeNum = isNaN(num) ? 0 : num;
        accessAndSet(picked.uif, key, safeNum);
        syncBitControlsForKey(key, safeNum);
      } else {
        accessAndSet(picked.uif, key, this.value);
        if (key == "text") {
          let $warn = $(this).siblings(".ws-warning");
          if (/^\s|\s$/.test(this.value)) {
            $warn.text(formatEdgeWhitespaceHint(this.value)).show();
          } else {
            $warn.hide();
          }
          if (picked && picked.uif && picked.uif.type == "string") {
            let $cap = $(picked);
            let $prev = $cap.find(".str-preview");
            if (this.value) {
              let snip = this.value.length > 24 ? this.value.slice(0, 24) + "…" : this.value;
              if (!$prev.length) {
                $prev = $('<span class="str-preview"></span>').appendTo($cap);
              }
              $prev.text('"' + snip + '"');
            } else {
              $prev.remove();
            }
          }
        }
      }

      await UpdateAll(data);
      renderSelectionOverlays(picked.uif);
      refreshAllCompareDiffs();
      if (picked.uif.type == "image") {
        let info = formatCropPixelsInfo(picked.uif);
        let $info = $(".controls .crop-px-info");
        if (info) {
          $info.text(info).show();
        } else {
          $info.hide();
        }
      }
      changed = true;
      // localStorage.setItem('changed', 'true');
      // localStorage.setItem('data', JSON.stringify(getJSON(data)));
    });

  $(".controls").find(">div").accordion();
  $(".controls").find(">div").data("accordion")._openAll();

  $('input[type="color"]').spectrum({
    preferredFormat: "rgb",
    showAlpha: true,
    chooseText: "pick",
  });

  refreshControlsDiffIndicators();
}

function reverseChild(obj) {
  if (obj.children) {
    obj.children.reverse();
    for (let child of obj.children) {
      reverseChild(child);
    }
  }
}

function count(obj) {
  let n = 1;
  if (obj.children) {
    for (let child of obj.children) {
      n += count(child);
    }
  }
  return n;
}

function BuildTree(obj, father) {
  let div = obj.div;
  let name = obj.id || "";
  if (father && father.type == "button") {
    if (obj.type == "image") {
      let index = obj.reserved || 0;
      if (index == 3) {
        name = "disable";
      } else if (index == 2) {
        name = "hover";
      } else if (index == 1) {
        name = "down";
      } else if (index == 0) {
        name = "normal";
      }
    }
  } else if (
    father &&
    father.type == "image" &&
    (castToNumber(father.style) & 0x10000) !== 0 &&
    obj.type == "image" &&
    !name
  ) {
    let frames = (father.children || []).filter((x) => x.type == "image");
    let frameIdx = frames.indexOf(obj);
    if (frameIdx >= 0) {
      name = "frame " + (frames.length - frameIdx);
    }
  }

  let previewHtml = "";
  if (obj.type == "string" && obj.text) {
    let snippet = String(obj.text);
    if (snippet.length > 24) {
      snippet = snippet.slice(0, 24) + "…";
    }
    previewHtml =
      '<span class="str-preview">"' + escapeHtmlAttr(snippet) + '"</span>';
  }

  let defaultChecked = obj.type !== "tree";
  if (div && !defaultChecked) {
    div.style.visibility = "hidden";
  }

  let checkBox;

  if (div) {
    checkBox = $(
      `<input tree${defaultChecked ? " checked" : ""} data-role=checkbox><span class="caption"><span class="sub">` +
        obj.type +
        "</span>" +
        (name ? " " + escapeHtmlAttr(name) : "") +
        previewHtml +
        "</span>"
    );
    checkBox[1]._name = name;
    checkBox[1].uif = obj;
    checkBox[1].div = div;
    checkBox[1].father = father;
    checkBox[0].div = div;
    checkBox[0].uif = obj;

    checkBox.on("change", function () {
      applyPrimaryTreeVisibility();
      scheduleTreeVisibilitySync();
    });

    checkBox.on("mouseover", function () {
      $("[uif]").removeClass("hover");
      $(div).addClass("hover");
      for (let root of getComparePaneRoots()) {
        let match = findMatchingNodeInTree(obj, root, { allowCrossType: true });
        if (match && match.div) {
          $(match.div).addClass("hover");
        }
      }
    });

    checkBox.on("mouseleave", function () {
      $("[uif]").removeClass("hover");
    });
  } else {
    checkBox = $(
      '<span class="caption"><span class="sub">' +
        obj.type +
        "</span>" +
        (name ? " " + name : "") +
        "</span>"
    );
    checkBox[0]._name = name;
    checkBox[0].uif = obj;
    checkBox[0].father = father;
  }

  if (father) {
    obj.tree = $(".tree").data("treeview").addTo(father.tree, {
      html: checkBox,
    });
  } else {
    obj.tree = $(".tree").data("treeview").addTo(null, {
      html: checkBox,
    });
  }

  if (obj.children) {
    for (let child of obj.children) {
      BuildTree(child, obj);
    }
  }

  if (obj.div) {
    obj.div.onclick = function (e) {
      e.stopPropagation();
      if (obj.tree) {
        let items = obj.tree.parents("li");

        $(".tree")
          .find(".expanded")
          .each((i, o) => {
            if (!items.find((n) => n == o)) {
              $(o).removeClass("expanded").children("ul").hide();
            }
          });

        items.each((i, o) => {
          $(o).addClass("expanded").children("ul").show();
        });

        obj.tree.find(">span.caption").click();

        $(".half")
          .scrollTop(0)
          .scrollTop(obj.tree.offset().top - $(".half").height() / 2);
      }
    };
  }
  $(".tree").data("treeview").toggleNode(obj.tree);
}

function getJSON(obj) {
  let item = {};
  for (let key of Object.keys(obj)) {
    if (key == "tree") continue;
    if (key == "div") continue;
    if (key == "father") continue;
    if (key == "children") continue;

    item[key] = obj[key];
  }

  if (obj.children) {
    item.children = [];
    for (let child of obj.children) {
      item.children.unshift(getJSON(child));
    }
  }

  return item;
}

function getButtonStateImages(btnObj) {
  let images = (btnObj.children || []).filter((x) => x.type == "image");
  let normal = images.find((x) => x.reserved == 0 || x.reserved == undefined);
  let down = images.find((x) => x.reserved == 1);
  let up = images.find((x) => x.reserved == 2);
  let disable = images.find((x) => x.reserved == 3);
  return { images, normal, down, up, disable };
}

function showButtonState(btnObj, targetImage) {
  if (!btnObj || !btnObj.div) return;
  let { images, normal } = getButtonStateImages(btnObj);
  if (!images.length) return;
  let active = targetImage || normal || images[0];
  btnObj.div._activeStateImage = active;
  for (let img of images) {
    if (img.div) {
      img.div.style.display = img === active ? "" : "none";
    }
  }
}

function setupButtonStates(btnObj) {
  let div = btnObj.div;
  if (!div) return;
  let { images, normal, down, up, disable } = getButtonStateImages(btnObj);
  if (!images.length) return;

  let initial;
  if (div._lockedState) {
    initial = resolveButtonStateImage(btnObj, div._lockedState) || normal || images[0];
  } else if (div._activeStateImage && images.includes(div._activeStateImage)) {
    initial = div._activeStateImage;
  } else {
    initial = normal || images[0];
  }
  showButtonState(btnObj, initial);

  div.onmouseenter = () => {
    if (div._lockedState) return;
    showButtonState(btnObj, up || normal);
    applyButtonHoverStateToOthers(btnObj, "hover");
  };
  div.onmouseleave = () => {
    if (div._lockedState) return;
    showButtonState(btnObj, normal);
    applyButtonHoverStateToOthers(btnObj, "normal");
  };
  div.onmousedown = (e) => {
    if (div._lockedState) return;
    showButtonState(btnObj, e.shiftKey ? disable || normal : down || normal);
    applyButtonHoverStateToOthers(btnObj, e.shiftKey ? "disable" : "down");
  };
  div.onmouseup = () => {
    if (div._lockedState) return;
    showButtonState(btnObj, up || normal);
    applyButtonHoverStateToOthers(btnObj, "hover");
  };
}

async function UpdateView(obj, silent, resourceBase) {
  let div = obj.div;

  // div.setAttribute('data-role', 'hint');
  // div.setAttribute('data-hint-position', 'bottom');
  // div.setAttribute('data-hint-text', obj.type + (obj.id ? ' (' + obj.id + ')' : ''));
  div.title = obj.type + (obj.id ? " (" + obj.id + ")" : "");
  // div.setAttribute('data-cls-hint', 'bg-cyan fg-white drop-shadow');

  div.style.width = castToNumber(obj.width) + "px";
  div.style.height = castToNumber(obj.height) + "px";

  if (obj.father) {
    div.style.position = "absolute";
    div.style.left = castToNumber(obj.x) - castToNumber(obj.father.x) + "px";
    div.style.top = castToNumber(obj.y) - castToNumber(obj.father.y) + "px";
  } else {
    div.style.position = "relative";
    div.style.left = "0px";
    div.style.top = "0px";
  }

  div.setAttribute("uif", "");
  div.setAttribute("uif_type", obj.type);

  if (obj.id) {
    div.setAttribute("uif_id", obj.id);
  }

  if (obj.type == "image") {
    await fillWithImageTexture(div, obj, silent, resourceBase);
  }

  if (obj.type == "string") {
    let color = obj.color || [255, 255, 255, 255];
    let alpha = color[3] / 255;
    div.style.color = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;

    let rawFontSize = castToNumber(obj.fontSize) || 11;
    let cellPx = Math.floor((rawFontSize * 96 + 36) / 72);
    let emPx = Math.max(6, Math.round(cellPx * 0.8));
    let isBold = (castToNumber(obj.fontFlags) & 1) !== 0;

    div.style.fontFamily = "Arial, sans-serif";
    div.style.fontSize = emPx + "px";
    div.style.lineHeight = cellPx + "px";
    div.style.fontWeight = isBold ? "bold" : "normal";
    div.style.display = "table";

    let style = castToNumber(obj.style);
    let isSingleLine = (style & 0x00100000) !== 0;
    let horizontal_align = "left";
    let vertical_align = "top";

    if (isSingleLine) {
      if (style & 0x00400000) {
        horizontal_align = "right";
      } else if (style & 0x00800000) {
        horizontal_align = "center";
      }
      if (style & 0x02000000) {
        vertical_align = "bottom";
      } else if (style & 0x04000000) {
        vertical_align = "middle";
      }
    }

    div.style.textAlign = horizontal_align;
    div.style.overflow = isSingleLine ? "hidden" : "";
    div.style.textShadow =
      style & 0x08000000
        ? `1px 1px 0 rgba(0, 0, 0, ${alpha}), 2px 2px 0 rgba(0, 0, 0, ${alpha})`
        : "";

    if (!div._textDiv) {
      let textDiv = document.createElement("div");
      textDiv.style.display = "table-cell";
      textDiv.style.wordBreak = "break-word";
      div._textDiv = textDiv;
      div.insertBefore(textDiv, div.firstChild);
    }
    div._textDiv.textContent = obj.text || "";
    div._textDiv.style.whiteSpace = isSingleLine ? "pre" : "break-spaces";
    div._textDiv.style.verticalAlign = vertical_align;
  }

  if (obj.type == "button") {
    setupButtonStates(obj);
  }

  if (obj.type == "image") {
    setupAnimatedImage(obj);
  }

  if (obj.type == "trackbar") {
    setupTrackBarOrder(obj);
  }

  if (obj.type == "progress" && div._progressPreview != null) {
    applyProgressPreview(obj, div._progressPreview, true);
  }
}

async function UpdateAll(obj, resourceBase) {
  if (obj.div) {
    await UpdateView(obj, true, resourceBase);
  }

  if (obj.children) {
    for (let child of obj.children) {
      await UpdateAll(child, resourceBase);
    }
  }
}

async function BuildView(obj, token, silent, resourceBase) {
  const isCancelled = () =>
    typeof token === "function"
      ? token()
      : token != null && token !== renderToken;
  if (isCancelled()) return null;

  let div = document.createElement("div");
  div.uif = obj;
  obj.div = div;
  if (!silent) {
    window.loaded++;
    loading((window.loaded / window.total) * 89 + 5);
  }

  await UpdateView(obj, silent, resourceBase);
  if (isCancelled()) return null;

  if (obj.children) {
    for (let child of obj.children) {
      if (isCancelled()) return null;
      child.father = obj;
      let childDom = await BuildView(child, token, silent, resourceBase);
      if (childDom) {
        div.appendChild(childDom);
      }
    }
  }

  if (obj.type == "button") {
    setupButtonStates(obj);
  }

  if (obj.type == "image") {
    setupAnimatedImage(obj);
  }

  if (obj.type == "trackbar") {
    setupTrackBarOrder(obj);
  }

  return div;
}

function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatEdgeWhitespaceHint(str) {
  if (!/^\s|\s$/.test(str)) return "";
  let visible = str.replace(/ /g, "·").replace(/\t/g, "→");
  return `Edge space: "${visible}"`;
}

function castToNumber(v) {
  v = +(v || 0);
  if (isNaN(v)) return 0;
  return v;
}

function absoluteCalculate(obj) {
  let x = castToNumber(obj.x);
  let y = castToNumber(obj.y);

  // eslint-disable-next-line no-constant-condition
  while (true) {
    obj = obj.father;
    if (!obj) break;
    if (!obj.father) break;

    x += castToNumber(obj.father.x) - castToNumber(obj.x);
    y += castToNumber(obj.father.y) - castToNumber(obj.y);
  }

  return { x, y };
}

function access(obj, key) {
  key = key.split(".");

  for (let k of key) {
    if (obj == null) return null;
    obj = obj[k];
  }
  return obj;
}

function accessAndSet(obj, key, value) {
  key = key.split(".");
  let setKey = key.pop();

  for (let k of key) {
    if (obj == null) return null;
    obj = obj[k];
  }

  return (obj[setKey] = value);
}

async function fillWithImageTexture(div, image, silent, resourceBase) {
  if (!image) {
    div.style.backgroundImage = "url(noimage.png)";
    div.style.backgroundSize = undefined;
    div.style.backgroundPositionX = undefined;
    div.style.backgroundPositionY = undefined;
    return;
  }

  if (!silent) {
    loading(undefined, image.texture);
  }
  let imgData = await getImage(image.texture, resourceBase);
  div.style.opacity = 1;

  if (imgData.noimage) {
    div._textureSize = null;
    if (imgData.blank && image.children && image.children.length) {
      div.style.backgroundImage = "";
    } else {
      div.style.backgroundImage = "url(noimage.png)";
      if (imgData.blank) {
        div.style.opacity = 0.2;
      }
    }
    div.style.backgroundSize = "";
    div.style.backgroundPositionX = "";
    div.style.backgroundPositionY = "";
    div.style.backgroundRepeat = "";
  } else {
    let texW = imgData.image.width;
    let texH = imgData.image.height;
    div._textureSize = { width: texW, height: texH };

    let crop = image.crop || { left: 0, top: 0, right: 1, bottom: 1 };
    let cropL = castToNumber(crop.left);
    let cropT = castToNumber(crop.top);
    let cropR = castToNumber(crop.right);
    let cropB = castToNumber(crop.bottom);
    let du = cropR - cropL;
    let dv = cropB - cropT;

    if (!resourceBase && resourceBlob[image.texture]) {
      div.style.backgroundImage = 'url("' + resourceBlob[image.texture] + '")';
    } else {
      div.style.backgroundImage =
        'url("' + buildTextureResourceUrl(image.texture, resourceBase) + '")';
    }

    div.style.backgroundRepeat = "no-repeat";
    div.style.imageRendering = isHdEnabled() ? "auto" : "pixelated";

    if (du <= 0 || dv <= 0 || !castToNumber(image.width) || !castToNumber(image.height)) {
      div.style.backgroundSize = "100% 100%";
      div.style.backgroundPositionX = "0px";
      div.style.backgroundPositionY = "0px";
    } else {
      let bgW = castToNumber(image.width) / du;
      let bgH = castToNumber(image.height) / dv;
      div.style.backgroundSize = bgW + "px " + bgH + "px";
      div.style.backgroundPositionX = -cropL * bgW + "px";
      div.style.backgroundPositionY = -cropT * bgH + "px";
    }
  }

  // if (image.children) {
  //   debugger;
  // }
}

function buildTextureResourceUrl(texturePath, resourceBase) {
  let clean = texturePath
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .replace(/\.[^.]+$/, ".png");
  let base = (resourceBase || "/resource").replace(/\/+$/, "");
  return base + "/" + clean + (isHdEnabled() ? "?hd=1" : "");
}

let _imageCache = {};
function getImage(img, resourceBase) {
  if (!img) {
    return new Promise(async (resolve) => {
      let noimage = await getImage("/noimage.png");
      resolve({ noimage: true, blank: true, image: noimage });
    });
  }

  if (!resourceBase && resourceBlob[img]) {
    return new Promise((resolve) => {
      let imgDom = document.createElement("img");
      imgDom.src = resourceBlob[img];
      imgDom.onload = function () {
        resolve({ image: imgDom });
      };
    });
  }

  const isBuiltIn = img === "/noimage.png";
  const url = isBuiltIn ? img : buildTextureResourceUrl(img, resourceBase);

  if (_imageCache[url]) {
    return _imageCache[url];
  }

  return new Promise((resolve) => {
    let imgDom = document.createElement("img");
    imgDom.src = url;
    imgDom.onload = function () {
      _imageCache[url] = { image: imgDom };
      resolve({ image: imgDom });
    };

    imgDom.onerror = async function () {
      if (!resourceBase) {
        Metro.toast.create("Missing texture: " + img, null, 5000, "warning");
      }
      let noimage = await getImage("/noimage.png");
      _imageCache[url] = { noimage: true, blank: false, image: noimage.image };
      resolve({ noimage: true, blank: false, image: noimage });
    };
  });
}

let $wrapper = $("._wrapper");
let $loading = $("._loading");
let $loadingText = $loading.find("._text");
let $loadingProgress = $loading.find("._progress");
let $loadingState = $loading.find("._state");

function loading(percent, lastState) {
  if (lastState != undefined) {
    $loadingState.text(lastState ? lastState : "loading..");
  }

  if (percent != undefined) {
    if (percent < 100) {
      $loadingProgress.css({ width: percent + "%" });
      $loadingText.text(parseInt(percent * 10) / 10 + "%");

      $wrapper.css({ display: "block" });
      $loading.css({ display: "block" });
    } else {
      $wrapper.css({ display: "none" });
      $loading.css({ display: "none" });
    }
  }
}

// setTimeout(function () {
//   let data = localStorage.getItem('data');
//   let selectedFile = localStorage.getItem('selectedFile');

//   if (data) {
//     render(JSON.parse(data), selectedFile);
//   }

// }, 50);

function generateDataUrl(input) {
  return new Promise((resolve) => {
    if (input.files && input.files[0]) {
      var reader = new FileReader();

      reader.onload = function (e) {
        resolve(e.target.result);
      };

      reader.readAsDataURL(input.files[0]);
    }
  });
}

function checkDimensions(url) {
  return new Promise((resolve, reject) => {
    let img = document.createElement("img");
    img.src = url;
    img.style.display = "none";
    let valid = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];

    img.onload = function () {
      if (!valid.some((x) => x == img.width)) {
        return reject(
          new Error(
            "Image width resolution should be power of 2! (eg: 32, 64, 128, 256, 512)"
          )
        );
      }
      if (!valid.some((x) => x == img.height)) {
        return reject(
          new Error(
            "Image height resolution should be power of 2! (eg: 32, 64, 128, 256, 512)"
          )
        );
      }

      resolve();
    };

    img.onerror = function () {
      reject(new Error("Invalid image"));
    };
  });
}

function generateBlobUrl(dataurl) {
  var arr = dataurl.split(","),
    mime = arr[0].match(/:(.*?);/)[1],
    bstr = atob(arr[1]),
    n = bstr.length,
    u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return URL.createObjectURL(new Blob([u8arr], { type: mime }));
}

setTimeout(function () {
  loading(100, "");
}, 50);

let drop = null;

document.body.ondrop = function dropHandler(ev) {
  ev.preventDefault();

  drop =
    ev.dataTransfer &&
    ev.dataTransfer.items &&
    ev.dataTransfer.items[0] &&
    (ev.dataTransfer.items[0].kind === "file"
      ? ev.dataTransfer.items[0].getAsFile()
      : null);

  if (changed) {
    Metro.dialog.open(".closeDialog");
    $(".closeDialog").addClass("drop");
    return;
  }

  // Prevent default behavior (Prevent file from being opened)

  fileDrop();
};

function fileDrop() {
  clearAllAnimTimers();
  clearSelectionOverlays();
  hidePropDiffTooltip();
  clearComparePanesContent();
  window.data = null;
  window.selectedFile = null;

  $("li.new").css({ display: "block" });
  $("li.open").css({ display: "block" });
  $("li.file_p").css({ display: "none" });
  $("span.file_p").text("");
  $("li.save").css({ display: "none" });
  $("li.json").css({ display: "none" });
  $("li.close").css({ display: "none" });
  $(".tree").empty();
  $("#view").empty();
  $(".controls").empty();
  changed = false;

  console.log("File(s) dropped");

  if (drop) {
    loadFile(drop);
  }
}

document.body.ondragover = function dragOverHandler(ev) {
  ev.preventDefault();
};

/* ---------- resource/uif quick browser ---------- */
let uifBrowserEnabled = false;
let uifAllFiles = [];
let uifFilteredFiles = [];
let uifCurrentFile = null;
let uifCurrentIndex = -1;
let uifAbortController = null;
const uifJsonCache = new Map();
const UIF_CACHE_LIMIT = 150;

const $uifBrowser = $("#uif-browser");
const $uifSelect = $("#uif-select");
const $uifFilter = $("#uif-filter");
const $uifCounter = $("#uif-counter");
const $uifStatus = $("#uif-status");
const $uifEucKr = $("#uif-euckr");
const $uifOutlines = $("#uif-outlines");
const $uifCompareWrap = $("#uif-compare-wrap");
const $uifCompare = $("#uif-compare");
const $uifHdWrap = $("#uif-hd-wrap");
const $uifHd = $("#uif-hd");
let hdAvailable = false;

if (localStorage.getItem("uif_outlines") === "false") {
  $uifOutlines.prop("checked", false);
  $(view).addClass("no-outlines");
}

$uifOutlines.on("change", function () {
  localStorage.setItem("uif_outlines", this.checked ? "true" : "false");
  $(view).toggleClass("no-outlines", !this.checked);
  $(".compare-view").toggleClass("no-outlines", !this.checked);
  this.blur();
});

function isHdEnabled() {
  return hdAvailable && $uifHd.is(":checked");
}

$uifHd.on("change", async function () {
  localStorage.setItem("uif_hd", this.checked ? "true" : "false");
  this.blur();
  if (window.data) {
    await UpdateAll(window.data);
  }
  await refreshComparePaneTextures();
});

if (localStorage.getItem("uif_euckr") === "true") {
  $uifEucKr.prop("checked", true);
}

function getParseEncoding() {
  return $uifEucKr.is(":checked") ? "euc-kr" : "ascii";
}

$uifEucKr.on("change", function () {
  if (
    changed &&
    (uifCurrentIndex >= 0 || lastUploadedFile) &&
    !window.confirm("Unsaved changes will be lost. Continue?")
  ) {
    this.checked = !this.checked;
    this.blur();
    return;
  }

  localStorage.setItem("uif_euckr", this.checked ? "true" : "false");
  this.blur();

  if (uifBrowserEnabled && uifCurrentIndex >= 0) {
    loadUifAt(uifCurrentIndex);
  } else if (lastUploadedFile) {
    loadFile(lastUploadedFile);
  }
});

function setUifStatus(text, isError) {
  $uifStatus.text(text || "");
  $uifStatus.toggleClass("error", !!isError);
}

function updateUifCounter() {
  const totalFiltered = uifFilteredFiles.length;
  const totalAll = uifAllFiles.length;
  const currentPos = uifCurrentIndex >= 0 ? uifCurrentIndex + 1 : 0;

  if (totalFiltered !== totalAll) {
    $uifCounter.text(`${currentPos} / ${totalFiltered} (${totalAll})`);
  } else {
    $uifCounter.text(`${currentPos} / ${totalAll}`);
  }
}

function populateUifSelect() {
  const frag = document.createDocumentFragment();
  if (!uifFilteredFiles.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = uifAllFiles.length ? "No matching UIF" : "No UIF files found";
    frag.appendChild(opt);
  } else {
    if (uifCurrentIndex < 0) {
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = `-- Select UIF (${uifFilteredFiles.length} files) --`;
      frag.appendChild(placeholder);
    }
    for (let i = 0; i < uifFilteredFiles.length; i++) {
      const name = uifFilteredFiles[i];
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = `${i + 1}. ${name}`;
      frag.appendChild(opt);
    }
  }

  $uifSelect.empty().append(frag);
  if (uifCurrentIndex >= 0 && uifFilteredFiles[uifCurrentIndex]) {
    $uifSelect.val(uifFilteredFiles[uifCurrentIndex]);
  } else {
    $uifSelect.val("");
  }
  updateUifCounter();
}

function resetUifBrowserSelection() {
  if (!uifBrowserEnabled) return;
  if (uifAbortController) {
    uifAbortController.abort();
    uifAbortController = null;
  }
  uifCurrentFile = null;
  uifCurrentIndex = -1;
  setUifStatus("");
  if (uifAllFiles.length) {
    populateUifSelect();
  }
}

function applyUifFilter() {
  const q = ($uifFilter.val() || "").trim().toLowerCase();
  if (!q) {
    uifFilteredFiles = uifAllFiles.slice();
  } else {
    uifFilteredFiles = uifAllFiles.filter((f) => f.toLowerCase().includes(q));
  }

  uifCurrentIndex = uifCurrentFile
    ? uifFilteredFiles.indexOf(uifCurrentFile)
    : -1;
  populateUifSelect();
}

function cacheSetUifJson(cacheKey, text) {
  if (uifJsonCache.has(cacheKey)) {
    uifJsonCache.delete(cacheKey);
  }
  uifJsonCache.set(cacheKey, text);
  if (uifJsonCache.size > UIF_CACHE_LIMIT) {
    const oldest = uifJsonCache.keys().next().value;
    uifJsonCache.delete(oldest);
  }
}

async function fetchUifJsonText(filename, signal) {
  const encoding = getParseEncoding();
  const cacheKey = encoding + ":" + filename;
  if (uifJsonCache.has(cacheKey)) {
    return uifJsonCache.get(cacheKey);
  }

  const res = await fetch(
    "/uif-json?file=" +
      encodeURIComponent(filename) +
      "&encoding=" +
      encodeURIComponent(encoding),
    {
      signal,
    }
  );
  const text = await res.text();
  if (!res.ok) {
    let msg = "Load failed";
    try {
      const parsed = JSON.parse(text);
      if (parsed && parsed.err) msg = parsed.err;
    } catch (e) {}
    throw new Error(msg);
  }

  cacheSetUifJson(cacheKey, text);
  return text;
}

function prefetchNeighborUifs(index) {
  const len = uifFilteredFiles.length;
  if (len <= 1) return;

  const encoding = getParseEncoding();
  const neighbors = [
    uifFilteredFiles[(index + 1) % len],
    uifFilteredFiles[(index - 1 + len) % len],
  ];
  for (const name of neighbors) {
    if (name && !uifJsonCache.has(encoding + ":" + name)) {
      fetchUifJsonText(name).catch(() => {});
    }
  }
}

async function loadUifAt(index) {
  const len = uifFilteredFiles.length;
  if (!len) return;

  if (
    changed &&
    !window.confirm("Unsaved changes will be lost. Continue?")
  ) {
    if (uifCurrentFile) {
      $uifSelect.val(uifCurrentFile);
    }
    return;
  }

  lastUploadedFile = null;

  const wrapped = ((index % len) + len) % len;
  const filename = uifFilteredFiles[wrapped];

  const hadPlaceholder = uifCurrentIndex < 0;
  uifCurrentIndex = wrapped;
  uifCurrentFile = filename;

  if (hadPlaceholder) {
    populateUifSelect();
  } else {
    $uifSelect.val(filename);
    updateUifCounter();
  }

  if (uifAbortController) {
    uifAbortController.abort();
  }
  const controller = new AbortController();
  uifAbortController = controller;
  const token = ++renderToken;

  setUifStatus("loading...");

  try {
    const rawJson = await fetchUifJsonText(filename, controller.signal);
    if (token !== renderToken) return;

    const parsed = JSON.parse(rawJson);
    await render(parsed, filename, { silent: true, token });
    if (token !== renderToken) return;

    setUifStatus("");
    prefetchNeighborUifs(wrapped);
  } catch (err) {
    if (err && err.name === "AbortError") return;
    if (token !== renderToken) return;

    const msg = err ? err.err || err.message : "Unknown";
    setUifStatus("Error: " + msg, true);
    Metro.toast.create("Error (" + filename + "): " + msg, null, 4000, "alert");
  }
}

function stepUif(delta) {
  const len = uifFilteredFiles.length;
  if (!len) return;

  if (uifCurrentIndex < 0) {
    loadUifAt(delta >= 0 ? 0 : len - 1);
  } else {
    loadUifAt(uifCurrentIndex + delta);
  }
}

$(".uif-prev").on("click", function () {
  stepUif(-1);
});

$(".uif-next").on("click", function () {
  stepUif(1);
});

$uifSelect.on("change", function () {
  const val = this.value;
  if (!val) return;
  const idx = uifFilteredFiles.indexOf(val);
  if (idx >= 0) {
    loadUifAt(idx);
  }
});

$uifFilter.on("input", function () {
  applyUifFilter();
});

$uifFilter.on("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    if (uifFilteredFiles.length) {
      const idx = uifCurrentIndex >= 0 ? uifCurrentIndex : 0;
      loadUifAt(idx);
      this.blur();
    }
  } else if (e.key === "Escape") {
    if (this.value) {
      this.value = "";
      applyUifFilter();
    } else {
      this.blur();
    }
  }
});

document.addEventListener("keydown", function (e) {
  if (!uifBrowserEnabled) return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;

  const active = document.activeElement;
  if (
    active &&
    ((active.tagName === "INPUT" && active.type !== "checkbox") ||
      active.tagName === "TEXTAREA" ||
      active.isContentEditable)
  ) {
    return;
  }

  if (
    $(".dialog.open").length ||
    $(".window").length ||
    $("#crop-helper-modal.open").length ||
    $("#diff-modal.open").length
  ) {
    return;
  }

  if (e.key === "ArrowRight" || e.key === "PageDown") {
    e.preventDefault();
    stepUif(1);
  } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
    e.preventDefault();
    stepUif(-1);
  }
});

(async function initUifBrowser() {
  try {
    const res = await fetch("/uif-list");
    if (!res.ok) return;
    const body = await res.json();
    if (!body) return;

    if (body.hdAvailable) {
      hdAvailable = true;
      if (localStorage.getItem("uif_hd") === "true") {
        $uifHd.prop("checked", true);
      }
      $uifHdWrap.css("display", "inline-flex");
    }

    if (Array.isArray(body.clients) && body.clients.length >= 2) {
      initCompareClients(body.clients);
    }

    if (!body.available) {
      return;
    }
    uifBrowserEnabled = true;
    uifAllFiles = Array.isArray(body.files) ? body.files : [];
    uifFilteredFiles = uifAllFiles.slice();
    populateUifSelect();
    $uifBrowser.addClass("visible");
  } catch (err) {
    // Keep browser hidden if resource/uif is unavailable
  }
})();

/* ---------- view-wrap zoom (scale) & drag-to-pan (center-anchored camera) ---------- */
const VIEW_SCALE_MIN = 0.25;
const VIEW_SCALE_MAX = 10;
const VIEW_SCALE_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4, 6, 8, 10];

const viewWrapEl = document.getElementById("view-wrap");
const viewStageEl = document.getElementById("view-stage");
const viewZoomControlsEl = document.getElementById("view-zoom-controls");
const viewScaleInput = document.getElementById("view-scale");

let viewScale = 1;
let viewCamX = 0;
let viewCamY = 0;

function clampScale(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 1;
  return Math.min(VIEW_SCALE_MAX, Math.max(VIEW_SCALE_MIN, Math.round(num * 100) / 100));
}

const supportsCssZoom =
  typeof CSS !== "undefined" && CSS.supports && CSS.supports("zoom", "2");

function applyPaneTransform(wrapEl, stageEl, innerViewEl) {
  if (!wrapEl || !stageEl) return;
  const w = wrapEl.clientWidth || 0;
  const h = wrapEl.clientHeight || 0;
  const tx = w / 2 - viewCamX * viewScale;
  const ty = h / 2 - viewCamY * viewScale;
  if (supportsCssZoom && innerViewEl) {
    stageEl.style.transform = `translate(${tx}px, ${ty}px)`;
    innerViewEl.style.zoom = String(viewScale);
  } else {
    stageEl.style.transform = `translate(${tx}px, ${ty}px) scale(${viewScale})`;
  }
}

function applyViewTransform() {
  applyPaneTransform(viewWrapEl, viewStageEl, view);
  const compareWraps = document.querySelectorAll(".compare-view-wrap");
  for (let i = 0; i < compareWraps.length; i++) {
    const wrap = compareWraps[i];
    const stage = wrap.querySelector(".compare-view-stage");
    const cView = wrap.querySelector(".compare-view");
    applyPaneTransform(wrap, stage, cView);
  }
  if (viewScaleInput && document.activeElement !== viewScaleInput) {
    viewScaleInput.value = String(viewScale);
  }
}

function setViewScale(nextScale, pivotClientX, pivotClientY, pivotEl) {
  const clamped = clampScale(nextScale);
  const targetWrap = pivotEl || viewWrapEl;
  if (targetWrap && pivotClientX != null && pivotClientY != null) {
    const rect = targetWrap.getBoundingClientRect();
    const relX = pivotClientX - rect.left - rect.width / 2;
    const relY = pivotClientY - rect.top - rect.height / 2;
    const worldX = viewCamX + relX / viewScale;
    const worldY = viewCamY + relY / viewScale;
    viewCamX = worldX - relX / clamped;
    viewCamY = worldY - relY / clamped;
  }
  viewScale = clamped;
  localStorage.setItem("uif_view_scale", String(viewScale));
  applyViewTransform();
}

function attachPanZoomToWrap(wrapEl) {
  if (!wrapEl) return;
  let isDragging = false;
  let didDrag = false;
  let suppressNextClick = false;
  let startX = 0;
  let startY = 0;
  let startCamX = 0;
  let startCamY = 0;

  wrapEl.addEventListener("mousedown", function (e) {
    if (e.button !== 0 && e.button !== 1) return;
    if (viewZoomControlsEl && viewZoomControlsEl.contains(e.target)) return;

    if (e.button === 1) {
      e.preventDefault();
    }

    isDragging = true;
    didDrag = false;
    startX = e.clientX;
    startY = e.clientY;
    startCamX = viewCamX;
    startCamY = viewCamY;
  });

  window.addEventListener("mousemove", function (e) {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!didDrag && Math.hypot(dx, dy) > 4) {
      didDrag = true;
      wrapEl.classList.add("dragging");
    }

    if (didDrag) {
      viewCamX = startCamX - dx / viewScale;
      viewCamY = startCamY - dy / viewScale;
      applyViewTransform();
    }
  });

  window.addEventListener("mouseup", function () {
    if (!isDragging) return;
    isDragging = false;
    wrapEl.classList.remove("dragging");
    if (didDrag) {
      suppressNextClick = true;
      setTimeout(() => {
        suppressNextClick = false;
      }, 0);
    }
  });

  wrapEl.addEventListener(
    "click",
    function (e) {
      if (suppressNextClick) {
        suppressNextClick = false;
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );

  wrapEl.addEventListener("dragstart", function (e) {
    e.preventDefault();
  });

  wrapEl.addEventListener(
    "wheel",
    function (e) {
      if (viewZoomControlsEl && viewZoomControlsEl.contains(e.target)) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      setViewScale(viewScale * factor, e.clientX, e.clientY, wrapEl);
    },
    { passive: false }
  );
}

function getDefaultCameraCenter() {
  if (window.data && (castToNumber(window.data.width) > 0 || castToNumber(window.data.height) > 0)) {
    return {
      x: castToNumber(window.data.width) / 2,
      y: castToNumber(window.data.height) / 2,
    };
  }
  return { x: 0, y: 0 };
}

function resetViewPan() {
  const center = getDefaultCameraCenter();
  viewCamX = center.x;
  viewCamY = center.y;
  applyViewTransform();
}

function resetViewZoomAndPan() {
  viewScale = 1;
  const center = getDefaultCameraCenter();
  viewCamX = center.x;
  viewCamY = center.y;
  localStorage.setItem("uif_view_scale", "1");
  applyViewTransform();
  if (viewScaleInput) {
    viewScaleInput.value = "1";
  }
}

(function initViewZoomAndPan() {
  if (!viewWrapEl || !viewStageEl) return;

  const urlScale = new URLSearchParams(window.location.search).get("scale");
  const savedScale = localStorage.getItem("uif_view_scale");
  if (urlScale != null && urlScale !== "") {
    viewScale = clampScale(urlScale);
  } else if (savedScale != null && savedScale !== "") {
    viewScale = clampScale(savedScale);
  }
  applyViewTransform();

  attachPanZoomToWrap(viewWrapEl);

  window.addEventListener("resize", applyViewTransform);
  if (typeof ResizeObserver !== "undefined") {
    const panesContainer = document.getElementById("view-panes");
    if (panesContainer) {
      new ResizeObserver(() => applyViewTransform()).observe(panesContainer);
    }
  }

  $(".zoom-in").on("click", function () {
    const rect = viewWrapEl.getBoundingClientRect();
    const next = VIEW_SCALE_STEPS.find((s) => s > viewScale + 0.001) || VIEW_SCALE_MAX;
    setViewScale(next, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });

  $(".zoom-out").on("click", function () {
    const rect = viewWrapEl.getBoundingClientRect();
    let prev = VIEW_SCALE_MIN;
    for (let i = VIEW_SCALE_STEPS.length - 1; i >= 0; i--) {
      if (VIEW_SCALE_STEPS[i] < viewScale - 0.001) {
        prev = VIEW_SCALE_STEPS[i];
        break;
      }
    }
    setViewScale(prev, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });

  $(".zoom-reset").on("click", function () {
    resetViewZoomAndPan();
  });

  $(viewScaleInput).on("change input", function () {
    const val = Number(this.value);
    if (!Number.isFinite(val) || val < VIEW_SCALE_MIN) return;
    const rect = viewWrapEl.getBoundingClientRect();
    setViewScale(val, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });

  $(viewScaleInput).on("blur", function () {
    this.value = String(viewScale);
  });
})();

/* ---------- Texture Crop Helper ---------- */
(function initCropHelper() {
  const modalEl = document.getElementById("crop-helper-modal");
  if (!modalEl) return;

  const viewportEl = document.getElementById("crop-viewport");
  const canvasWrapEl = document.getElementById("crop-canvas-wrap");
  const imgEl = document.getElementById("crop-img");
  const boxEl = document.getElementById("crop-box");
  const metaEl = document.getElementById("crop-tex-meta");
  const zoomLabelEl = document.getElementById("crop-zoom-label");
  const previewEl = document.getElementById("crop-preview");
  const uvReadoutEl = document.getElementById("crop-uv-readout");
  const cursorReadoutEl = document.getElementById("crop-cursor-readout");
  const syncWhEl = document.getElementById("crop-sync-wh");

  const pxInputs = {
    l: document.getElementById("crop-px-l"),
    t: document.getElementById("crop-px-t"),
    r: document.getElementById("crop-px-r"),
    b: document.getElementById("crop-px-b"),
    w: document.getElementById("crop-px-w"),
    h: document.getElementById("crop-px-h"),
  };

  const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 12, 16];

  let targetUif = null;
  let texW = 0;
  let texH = 0;
  let texSrc = "";
  let zoom = 1;
  let sel = { l: 0, t: 0, r: 1, b: 1 };

  function clampInt(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  function normalizeSel(next) {
    let l = clampInt(next.l, 0, Math.max(0, texW - 1));
    let t = clampInt(next.t, 0, Math.max(0, texH - 1));
    let r = clampInt(next.r, l + 1, texW);
    let b = clampInt(next.b, t + 1, texH);
    sel = { l, t, r, b };
  }

  function updateCropUi() {
    if (!texW || !texH) return;

    canvasWrapEl.style.width = Math.round(texW * zoom) + "px";
    canvasWrapEl.style.height = Math.round(texH * zoom) + "px";
    zoomLabelEl.textContent =
      (Math.round(zoom * 100) / 100) + "x";

    boxEl.style.left = sel.l * zoom + "px";
    boxEl.style.top = sel.t * zoom + "px";
    boxEl.style.width = Math.max(1, (sel.r - sel.l) * zoom) + "px";
    boxEl.style.height = Math.max(1, (sel.b - sel.t) * zoom) + "px";

    const w = sel.r - sel.l;
    const h = sel.b - sel.t;
    if (document.activeElement !== pxInputs.l) pxInputs.l.value = String(sel.l);
    if (document.activeElement !== pxInputs.t) pxInputs.t.value = String(sel.t);
    if (document.activeElement !== pxInputs.r) pxInputs.r.value = String(sel.r);
    if (document.activeElement !== pxInputs.b) pxInputs.b.value = String(sel.b);
    if (document.activeElement !== pxInputs.w) pxInputs.w.value = String(w);
    if (document.activeElement !== pxInputs.h) pxInputs.h.value = String(h);

    const uL = sel.l / texW;
    const uT = sel.t / texH;
    const uR = sel.r / texW;
    const uB = sel.b / texH;
    uvReadoutEl.textContent =
      `left:   ${uL}\n` +
      `top:    ${uT}\n` +
      `right:  ${uR}\n` +
      `bottom: ${uB}`;

    // Cropped sprite preview thumbnail
    const maxW = 228;
    const maxH = 96;
    const pScale = Math.min(maxW / Math.max(1, w), maxH / Math.max(1, h), 3);
    previewEl.style.width = Math.max(1, Math.round(w * pScale)) + "px";
    previewEl.style.height = Math.max(1, Math.round(h * pScale)) + "px";
    previewEl.style.backgroundImage = `url("${texSrc}")`;
    previewEl.style.backgroundSize = `${texW * pScale}px ${texH * pScale}px`;
    previewEl.style.backgroundPosition = `${-sel.l * pScale}px ${-sel.t * pScale}px`;
  }

  function setZoom(nextZoom, pivotClientX, pivotClientY) {
    const clamped = Math.max(0.25, Math.min(16, Math.round(nextZoom * 100) / 100));
    if (pivotClientX != null && pivotClientY != null) {
      const wrapRect = canvasWrapEl.getBoundingClientRect();
      const vpRect = viewportEl.getBoundingClientRect();
      const imgX = (pivotClientX - wrapRect.left) / zoom;
      const imgY = (pivotClientY - wrapRect.top) / zoom;
      zoom = clamped;
      updateCropUi();
      const vpMouseX = pivotClientX - vpRect.left;
      const vpMouseY = pivotClientY - vpRect.top;
      viewportEl.scrollLeft = imgX * zoom - vpMouseX + 20;
      viewportEl.scrollTop = imgY * zoom - vpMouseY + 20;
    } else {
      zoom = clamped;
      updateCropUi();
    }
  }

  function fitZoom() {
    if (!texW || !texH) return;
    const availW = Math.max(100, viewportEl.clientWidth - 48);
    const availH = Math.max(100, viewportEl.clientHeight - 48);
    const fit = Math.min(availW / texW, availH / texH, 4);
    setZoom(Math.max(0.25, fit));
  }

  function clientToTexPx(clientX, clientY) {
    const rect = canvasWrapEl.getBoundingClientRect();
    const x = Math.round((clientX - rect.left) / zoom);
    const y = Math.round((clientY - rect.top) / zoom);
    return {
      x: Math.max(0, Math.min(texW, x)),
      y: Math.max(0, Math.min(texH, y)),
    };
  }

  function closeCropHelper() {
    modalEl.classList.remove("open");
    targetUif = null;
  }

  window.openCropHelper = async function openCropHelper(uif) {
    if (!uif || uif.type != "image") return;
    if (!uif.texture) {
      Metro.toast.create("Texture file is empty.", null, 3000, "warning");
      return;
    }

    const imgData = await getImage(uif.texture);
    if (!imgData || imgData.noimage || !imgData.image) {
      Metro.toast.create("Texture could not be loaded: " + uif.texture, null, 4000, "alert");
      return;
    }

    targetUif = uif;
    texW = imgData.image.width;
    texH = imgData.image.height;
    texSrc = imgData.image.src;

    imgEl.src = texSrc;
    metaEl.textContent = `${uif.texture} (${texW}×${texH})`;
    syncWhEl.checked = false;
    cursorReadoutEl.textContent = "Hover texture for px / UV";

    const c = uif.crop || { left: 0, top: 0, right: 1, bottom: 1 };
    const initL = Math.round(castToNumber(c.left) * texW);
    const initT = Math.round(castToNumber(c.top) * texH);
    const initR = Math.round(castToNumber(c.right) * texW);
    const initB = Math.round(castToNumber(c.bottom) * texH);
    if (initR > initL && initB > initT) {
      normalizeSel({ l: initL, t: initT, r: initR, b: initB });
    } else {
      normalizeSel({ l: 0, t: 0, r: texW, b: texH });
    }

    modalEl.classList.add("open");
    fitZoom();

    // Scroll to bring the current selection into view
    const centerX = ((sel.l + sel.r) / 2) * zoom;
    const centerY = ((sel.t + sel.b) / 2) * zoom;
    viewportEl.scrollLeft = Math.max(0, centerX - viewportEl.clientWidth / 2 + 20);
    viewportEl.scrollTop = Math.max(0, centerY - viewportEl.clientHeight / 2 + 20);
  };

  let dragMode = null; // 'draw' | 'move' | handle string
  let dragStartPx = null;
  let dragStartSel = null;

  canvasWrapEl.addEventListener("mousedown", function (e) {
    if (e.button !== 0 || !texW || !texH) return;
    e.preventDefault();

    const handle = e.target.getAttribute("data-handle");
    const pt = clientToTexPx(e.clientX, e.clientY);
    dragStartPx = pt;
    dragStartSel = { ...sel };

    if (handle) {
      dragMode = handle;
    } else if (e.target === boxEl) {
      dragMode = "move";
    } else {
      dragMode = "draw";
      const startX = Math.min(texW - 1, pt.x);
      const startY = Math.min(texH - 1, pt.y);
      dragStartPx = { x: startX, y: startY };
      normalizeSel({ l: startX, t: startY, r: startX + 1, b: startY + 1 });
      updateCropUi();
    }
  });

  window.addEventListener("mousemove", function (e) {
    if (!modalEl.classList.contains("open") || !texW || !texH) return;

    const pt = clientToTexPx(e.clientX, e.clientY);
    if (canvasWrapEl.contains(e.target) || dragMode) {
      cursorReadoutEl.textContent =
        `Cursor: ${pt.x}, ${pt.y} px | u ${(pt.x / texW).toFixed(5)}, v ${(pt.y / texH).toFixed(5)}`;
    }

    if (!dragMode || !dragStartPx || !dragStartSel) return;

    if (dragMode === "draw") {
      const l = Math.min(dragStartPx.x, pt.x);
      const t = Math.min(dragStartPx.y, pt.y);
      const r = Math.max(dragStartPx.x, pt.x);
      const b = Math.max(dragStartPx.y, pt.y);
      normalizeSel({ l, t, r: Math.max(l + 1, r), b: Math.max(t + 1, b) });
    } else if (dragMode === "move") {
      const dx = pt.x - dragStartPx.x;
      const dy = pt.y - dragStartPx.y;
      const w = dragStartSel.r - dragStartSel.l;
      const h = dragStartSel.b - dragStartSel.t;
      const nl = clampInt(dragStartSel.l + dx, 0, texW - w);
      const nt = clampInt(dragStartSel.t + dy, 0, texH - h);
      sel = { l: nl, t: nt, r: nl + w, b: nt + h };
    } else {
      let { l, t, r, b } = dragStartSel;
      if (dragMode.includes("w")) l = Math.min(pt.x, r - 1);
      if (dragMode.includes("e")) r = Math.max(pt.x, l + 1);
      if (dragMode.includes("n")) t = Math.min(pt.y, b - 1);
      if (dragMode.includes("s")) b = Math.max(pt.y, t + 1);
      normalizeSel({ l, t, r, b });
    }
    updateCropUi();
  });

  window.addEventListener("mouseup", function () {
    dragMode = null;
    dragStartPx = null;
    dragStartSel = null;
  });

  viewportEl.addEventListener(
    "wheel",
    function (e) {
      if (!modalEl.classList.contains("open")) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2;
      setZoom(zoom * factor, e.clientX, e.clientY);
    },
    { passive: false }
  );

  $(pxInputs.l).on("input change", function () {
    normalizeSel({ ...sel, l: Number(this.value) || 0 });
    updateCropUi();
  });
  $(pxInputs.t).on("input change", function () {
    normalizeSel({ ...sel, t: Number(this.value) || 0 });
    updateCropUi();
  });
  $(pxInputs.r).on("input change", function () {
    normalizeSel({ ...sel, r: Number(this.value) || 1 });
    updateCropUi();
  });
  $(pxInputs.b).on("input change", function () {
    normalizeSel({ ...sel, b: Number(this.value) || 1 });
    updateCropUi();
  });
  $(pxInputs.w).on("input change", function () {
    const w = Math.max(1, Number(this.value) || 1);
    normalizeSel({ ...sel, r: sel.l + w });
    updateCropUi();
  });
  $(pxInputs.h).on("input change", function () {
    const h = Math.max(1, Number(this.value) || 1);
    normalizeSel({ ...sel, b: sel.t + h });
    updateCropUi();
  });

  $(".crop-zoom-in").on("click", function () {
    const next = ZOOM_STEPS.find((s) => s > zoom + 0.001) || ZOOM_STEPS[ZOOM_STEPS.length - 1];
    setZoom(next);
  });
  $(".crop-zoom-out").on("click", function () {
    let prev = ZOOM_STEPS[0];
    for (let i = ZOOM_STEPS.length - 1; i >= 0; i--) {
      if (ZOOM_STEPS[i] < zoom - 0.001) {
        prev = ZOOM_STEPS[i];
        break;
      }
    }
    setZoom(prev);
  });
  $(".crop-zoom-fit").on("click", function () {
    fitZoom();
  });
  $(".crop-modal-close").on("click", function () {
    closeCropHelper();
  });
  modalEl.addEventListener("mousedown", function (e) {
    if (e.target === modalEl) {
      closeCropHelper();
    }
  });

  $(".crop-modal-apply").on("click", async function () {
    if (!targetUif || !texW || !texH) return;

    const uL = sel.l / texW;
    const uT = sel.t / texH;
    const uR = sel.r / texW;
    const uB = sel.b / texH;

    targetUif.crop = { left: uL, top: uT, right: uR, bottom: uB };

    if (syncWhEl.checked) {
      targetUif.width = sel.r - sel.l;
      targetUif.height = sel.b - sel.t;
      $('.controls input[key="width"]').val(targetUif.width);
      $('.controls input[key="height"]').val(targetUif.height);
    }

    $('.controls input[key="crop.left"]').val(uL);
    $('.controls input[key="crop.top"]').val(uT);
    $('.controls input[key="crop.right"]').val(uR);
    $('.controls input[key="crop.bottom"]').val(uB);

    await UpdateAll(window.data);
    renderSelectionOverlays(targetUif);
    refreshAllCompareDiffs();
    const info = formatCropPixelsInfo(targetUif);
    if (info) {
      $(".controls .crop-px-info").text(info).show();
    }
    changed = true;
    closeCropHelper();
  });

  document.addEventListener("keydown", function (e) {
    if (!modalEl.classList.contains("open")) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeCropHelper();
      return;
    }

    const active = document.activeElement;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
      return;
    }

    let dx = 0;
    let dy = 0;
    if (e.key === "ArrowLeft") dx = -1;
    else if (e.key === "ArrowRight") dx = 1;
    else if (e.key === "ArrowUp") dy = -1;
    else if (e.key === "ArrowDown") dy = 1;
    else return;

    e.preventDefault();
    if (e.shiftKey) {
      normalizeSel({ ...sel, r: sel.r + dx, b: sel.b + dy });
    } else {
      const w = sel.r - sel.l;
      const h = sel.b - sel.t;
      const nl = clampInt(sel.l + dx, 0, texW - w);
      const nt = clampInt(sel.t + dy, 0, texH - h);
      sel = { l: nl, t: nt, r: nl + w, b: nt + h };
    }
    updateCropUi();
  });
})();

/* ---------- Multi-client Compare, Smart UIF Matching & Structured Diff ---------- */
let allClients = [];
let comparePanes = [];
let compareEnabled = false;
const compareJsonCache = new Map();
const COMPARE_CACHE_LIMIT = 200;

const viewPanesEl = document.getElementById("view-panes");
const primaryPaneEl = viewPanesEl
  ? viewPanesEl.querySelector(".primary-pane")
  : null;
const primaryPaneBarEl = document.getElementById("primary-pane-bar");
const primaryClientBadgeEl = document.getElementById("primary-client-badge");
const primaryPaneFileEl = document.getElementById("primary-pane-file");

function normalizeUifStemClient(filePath) {
  const norm = String(filePath || "").replace(/\\/g, "/");
  const base = norm.includes("/") ? norm.slice(norm.lastIndexOf("/") + 1) : norm;
  let stem = base.replace(/\.uif$/i, "").toLowerCase();
  stem = stem.replace(/^\d+_/, "");
  stem = stem.replace(/_(us|en|tr|jp|kr|ch|tw|cn|de|fr)$/i, "");
  return stem;
}

function looseUifStemClient(filePath) {
  return normalizeUifStemClient(filePath).replace(/[_\-\s]+/g, "");
}

function uifFolderRank(filePath, preferredFolder) {
  const norm = String(filePath || "").replace(/\\/g, "/").toLowerCase();
  const folder = norm.includes("/") ? norm.slice(0, norm.lastIndexOf("/")) : "";
  if (preferredFolder && folder === preferredFolder) return 0;
  if (folder === "ui_us") return 1;
  if (folder === "ui") return 2;
  if (folder === "uif") return 3;
  return 4;
}

function findBestUifMatchClient(sourcePath, targetFiles) {
  if (!sourcePath || !Array.isArray(targetFiles) || !targetFiles.length) {
    return null;
  }

  const srcNorm = String(sourcePath).replace(/\\/g, "/").toLowerCase();
  const srcFolder = srcNorm.includes("/") ? srcNorm.slice(0, srcNorm.lastIndexOf("/")) : "";
  const srcBase = srcNorm.includes("/") ? srcNorm.slice(srcNorm.lastIndexOf("/") + 1) : srcNorm;
  const srcStem = normalizeUifStemClient(srcNorm);
  const srcLoose = looseUifStemClient(srcNorm);

  const exact = targetFiles.find(
    (f) => f.replace(/\\/g, "/").toLowerCase() === srcNorm
  );
  if (exact) return { file: exact, matchType: "exact" };

  const sameBase = targetFiles.filter((f) => {
    const n = f.replace(/\\/g, "/").toLowerCase();
    const b = n.includes("/") ? n.slice(n.lastIndexOf("/") + 1) : n;
    return b === srcBase;
  });
  if (sameBase.length) {
    sameBase.sort(
      (a, b) =>
        uifFolderRank(a, srcFolder) - uifFolderRank(b, srcFolder) ||
        a.length - b.length
    );
    return { file: sameBase[0], matchType: "filename" };
  }

  const sameStem = targetFiles.filter(
    (f) => normalizeUifStemClient(f) === srcStem
  );
  if (sameStem.length) {
    sameStem.sort(
      (a, b) =>
        uifFolderRank(a, srcFolder) - uifFolderRank(b, srcFolder) ||
        a.length - b.length
    );
    return { file: sameStem[0], matchType: "stem" };
  }

  if (srcLoose) {
    const sameLoose = targetFiles.filter(
      (f) => looseUifStemClient(f) === srcLoose
    );
    if (sameLoose.length) {
      sameLoose.sort(
        (a, b) =>
          uifFolderRank(a, srcFolder) - uifFolderRank(b, srcFolder) ||
          a.length - b.length
      );
      return { file: sameLoose[0], matchType: "fuzzy" };
    }
  }

  return null;
}

function updateCompareVisibility() {
  if (!viewPanesEl || !primaryPaneBarEl) return;
  const active = compareEnabled && comparePanes.length > 0;
  viewPanesEl.classList.toggle("comparing", active);
  primaryPaneBarEl.style.display = active ? "flex" : "none";
  applyViewTransform();
  refreshTreeDiffIndicators();
  refreshControlsDiffIndicators();
}

function resetAllPaneWidths() {
  if (!viewPanesEl) return;
  const panes = viewPanesEl.querySelectorAll(".view-pane");
  for (let i = 0; i < panes.length; i++) {
    panes[i].style.flex = "1 1 0";
  }
  applyViewTransform();
}

function createPaneResizer(leftPane, rightPane) {
  const resizer = document.createElement("div");
  resizer.className = "pane-resizer";
  resizer.title = "Drag to resize panes (double-click to reset equal widths)";

  const MIN_PANE_WIDTH = 140;
  let dragging = false;
  let startX = 0;
  let startLeftW = 0;
  let startRightW = 0;
  let pairW = 0;

  resizer.addEventListener("mousedown", function (e) {
    if (e.button !== 0) return;
    e.preventDefault();
    dragging = true;
    startX = e.clientX;
    resizer.classList.add("resizing");
    document.body.style.cursor = "col-resize";

    // Snapshot all current pane widths so only leftPane and rightPane change
    const allPanes = viewPanesEl.querySelectorAll(".view-pane");
    const widths = Array.from(allPanes).map(
      (p) => p.getBoundingClientRect().width
    );
    allPanes.forEach((p, idx) => {
      p.style.flex = `${Math.max(MIN_PANE_WIDTH, widths[idx])} 1 0`;
    });

    startLeftW = leftPane.getBoundingClientRect().width;
    startRightW = rightPane.getBoundingClientRect().width;
    pairW = startLeftW + startRightW;
  });

  window.addEventListener("mousemove", function (e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const minW = Math.min(MIN_PANE_WIDTH, pairW / 2);
    const nextLeft = Math.max(minW, Math.min(pairW - minW, startLeftW + dx));
    const nextRight = pairW - nextLeft;
    leftPane.style.flex = `${nextLeft} 1 0`;
    rightPane.style.flex = `${nextRight} 1 0`;
    applyViewTransform();
  });

  window.addEventListener("mouseup", function () {
    if (!dragging) return;
    dragging = false;
    resizer.classList.remove("resizing");
    document.body.style.cursor = "";
    applyViewTransform();
  });

  resizer.addEventListener("dblclick", function () {
    resetAllPaneWidths();
  });

  return resizer;
}

function initCompareClients(clients) {
  allClients = clients;
  comparePanes = [];
  if (!viewPanesEl) return;
  $(viewPanesEl).find(".compare-pane, .pane-resizer").remove();
  if (primaryPaneEl) {
    primaryPaneEl.style.flex = "1 1 0";
  }

  if (clients.length < 2) {
    compareEnabled = false;
    updateCompareVisibility();
    return;
  }

  if (primaryClientBadgeEl) {
    primaryClientBadgeEl.textContent = clients[0].label;
    primaryClientBadgeEl.title = clients[0].dir;
  }

  const savedCompare = localStorage.getItem("uif_compare");
  compareEnabled = savedCompare !== "false";
  $uifCompare.prop("checked", compareEnabled);
  $uifCompareWrap.css("display", "inline-flex");

  let prevPaneEl = primaryPaneEl;

  for (let i = 1; i < clients.length; i++) {
    const client = clients[i];
    const paneEl = document.createElement("div");
    paneEl.className = "view-pane compare-pane";
    paneEl.style.flex = "1 1 0";
    paneEl.setAttribute("data-client-id", String(client.id));

    const barEl = document.createElement("div");
    barEl.className = "pane-bar";

    const badgeEl = document.createElement("span");
    badgeEl.className = "pane-badge";
    badgeEl.textContent = client.label;
    badgeEl.title = client.dir;

    const matchEl = document.createElement("span");
    matchEl.className = "pane-match-badge";
    matchEl.textContent = "idle";

    const selectEl = document.createElement("select");
    selectEl.className = "compare-file-select";
    selectEl.title = `Select UIF from ${client.label}`;
    const emptyOpt = document.createElement("option");
    emptyOpt.value = "";
    emptyOpt.textContent = `-- None (${client.files.length} files) --`;
    selectEl.appendChild(emptyOpt);
    for (let j = 0; j < client.files.length; j++) {
      const opt = document.createElement("option");
      opt.value = client.files[j];
      opt.textContent = client.files[j];
      selectEl.appendChild(opt);
    }

    const diffBtn = document.createElement("button");
    diffBtn.type = "button";
    diffBtn.className = "button small secondary compare-diff-btn";
    diffBtn.textContent = "Diff";
    diffBtn.disabled = true;

    barEl.appendChild(badgeEl);
    barEl.appendChild(matchEl);
    barEl.appendChild(selectEl);
    barEl.appendChild(diffBtn);

    const wrapEl = document.createElement("div");
    wrapEl.className = "compare-view-wrap";

    const stageEl = document.createElement("div");
    stageEl.className = "compare-view-stage";

    const cViewEl = document.createElement("div");
    cViewEl.className = "compare-view";
    if (!$uifOutlines.is(":checked")) {
      cViewEl.classList.add("no-outlines");
    }

    const emptyMsgEl = document.createElement("div");
    emptyMsgEl.className = "compare-empty";
    emptyMsgEl.textContent = "Select a UIF file to compare";

    stageEl.appendChild(cViewEl);
    wrapEl.appendChild(stageEl);
    wrapEl.appendChild(emptyMsgEl);

    paneEl.appendChild(barEl);
    paneEl.appendChild(wrapEl);

    if (prevPaneEl) {
      viewPanesEl.appendChild(createPaneResizer(prevPaneEl, paneEl));
    }
    viewPanesEl.appendChild(paneEl);
    prevPaneEl = paneEl;

    attachPanZoomToWrap(wrapEl);

    const pane = {
      client,
      resourceBase: `/client/${client.id}/resource`,
      paneEl,
      matchEl,
      selectEl,
      diffBtn,
      wrapEl,
      stageEl,
      viewEl: cViewEl,
      emptyMsgEl,
      currentFile: null,
      matchType: null,
      rawData: null,
      viewData: null,
      lastDiff: null,
      token: 0,
      abortController: null,
    };

    selectEl.addEventListener("change", function () {
      const chosen = this.value;
      if (!chosen) {
        clearSingleComparePane(pane, "No file selected", "missing");
      } else {
        loadComparePaneFile(pane, chosen, "manual");
      }
      this.blur();
    });

    diffBtn.addEventListener("click", function () {
      openDiffModal(pane);
    });

    cViewEl.addEventListener("click", function (e) {
      if (!window.data) return;
      const targetEl = e.target.closest("[uif]");
      if (!targetEl || !targetEl.uif) return;
      const match = findMatchingNodeInTree(targetEl.uif, window.data, {
        allowCrossType: true,
      });
      if (match && match.div && typeof match.div.onclick === "function") {
        match.div.onclick({ stopPropagation() {} });
      }
    });

    comparePanes.push(pane);
  }

  $uifCompare.off("change.compare").on("change.compare", function () {
    compareEnabled = this.checked;
    localStorage.setItem("uif_compare", compareEnabled ? "true" : "false");
    this.blur();
    updateCompareVisibility();
    if (compareEnabled && window.selectedFile) {
      syncComparePanesForPrimary(window.selectedFile);
    }
  });

  updateCompareVisibility();
}

function setCompareMatchBadge(pane, matchType) {
  pane.matchType = matchType;
  pane.matchEl.className = "pane-match-badge " + (matchType || "");
  const labels = {
    exact: "exact",
    filename: "folder",
    stem: "smart",
    fuzzy: "smart",
    manual: "manual",
    missing: "missing",
    loading: "loading",
    error: "error",
  };
  pane.matchEl.textContent = labels[matchType] || "idle";
}

function clearSingleComparePane(pane, message, badge) {
  pane.token++;
  if (pane.abortController) {
    pane.abortController.abort();
    pane.abortController = null;
  }
  stopAnimTimersInTree(pane.viewData);
  pane.currentFile = null;
  pane.rawData = null;
  pane.viewData = null;
  pane.lastDiff = null;
  pane.viewEl.innerHTML = "";
  pane.emptyMsgEl.textContent = message || "";
  pane.emptyMsgEl.style.display = message ? "flex" : "none";
  pane.selectEl.value = "";
  pane.diffBtn.disabled = true;
  pane.diffBtn.textContent = "Diff";
  pane.diffBtn.className = "button small secondary compare-diff-btn";
  setCompareMatchBadge(pane, badge || "");
  refreshTreeDiffIndicators();
  refreshControlsDiffIndicators();
}

function clearComparePanesContent() {
  if (primaryPaneFileEl) {
    primaryPaneFileEl.textContent = "";
  }
  for (let pane of comparePanes) {
    clearSingleComparePane(pane, "Select a UIF file to compare", "");
  }
}

async function fetchClientUifJsonText(clientId, filename, signal) {
  const encoding = getParseEncoding();
  const cacheKey = `${clientId}:${encoding}:${filename}`;
  if (compareJsonCache.has(cacheKey)) {
    return compareJsonCache.get(cacheKey);
  }

  const res = await fetch(
    `/uif-json?client=${encodeURIComponent(clientId)}&file=${encodeURIComponent(
      filename
    )}&encoding=${encodeURIComponent(encoding)}`,
    { signal }
  );
  const text = await res.text();
  if (!res.ok) {
    let msg = "Load failed";
    try {
      const parsed = JSON.parse(text);
      if (parsed && parsed.err) msg = parsed.err;
    } catch (e) {}
    throw new Error(msg);
  }

  if (compareJsonCache.has(cacheKey)) {
    compareJsonCache.delete(cacheKey);
  }
  compareJsonCache.set(cacheKey, text);
  if (compareJsonCache.size > COMPARE_CACHE_LIMIT) {
    const oldest = compareJsonCache.keys().next().value;
    compareJsonCache.delete(oldest);
  }
  return text;
}

async function loadComparePaneFile(pane, filename, matchType) {
  if (pane.abortController) {
    pane.abortController.abort();
  }
  const controller = new AbortController();
  pane.abortController = controller;
  const myToken = ++pane.token;

  pane.currentFile = filename;
  pane.selectEl.value = filename;
  setCompareMatchBadge(pane, "loading");
  pane.emptyMsgEl.textContent = "Loading " + filename + "...";
  pane.emptyMsgEl.style.display = "flex";

  try {
    const rawText = await fetchClientUifJsonText(
      pane.client.id,
      filename,
      controller.signal
    );
    if (myToken !== pane.token) return;

    const rawCanonical = JSON.parse(rawText);
    const viewClone = JSON.parse(rawText);
    reverseChild(viewClone);

    const dom = await BuildView(
      viewClone,
      () => myToken !== pane.token,
      true,
      pane.resourceBase
    );
    if (myToken !== pane.token || !dom) return;

    stopAnimTimersInTree(pane.viewData);
    pane.rawData = rawCanonical;
    pane.viewData = viewClone;
    pane.viewEl.innerHTML = "";
    pane.viewEl.appendChild(dom);
    pane.emptyMsgEl.style.display = "none";
    setCompareMatchBadge(pane, matchType);
    applyViewTransform();
    syncPrimaryStatesToComparePane(pane);
    updateComparePaneDiff(pane);
  } catch (err) {
    if (err && err.name === "AbortError") return;
    if (myToken !== pane.token) return;
    pane.rawData = null;
    pane.viewData = null;
    pane.viewEl.innerHTML = "";
    pane.emptyMsgEl.textContent =
      "Error (" + filename + "): " + (err ? err.message : "Unknown");
    pane.emptyMsgEl.style.display = "flex";
    pane.diffBtn.disabled = true;
    pane.diffBtn.textContent = "Diff";
    setCompareMatchBadge(pane, "error");
  }
}

function syncComparePanesForPrimary(primaryFile) {
  if (primaryPaneFileEl) {
    primaryPaneFileEl.textContent = primaryFile || "";
  }
  if (!comparePanes.length || !compareEnabled) return;
  if (!primaryFile) {
    clearComparePanesContent();
    return;
  }

  for (let pane of comparePanes) {
    const match = findBestUifMatchClient(primaryFile, pane.client.files);
    if (match) {
      loadComparePaneFile(pane, match.file, match.matchType);
    } else {
      clearSingleComparePane(
        pane,
        `No matching UIF found in "${pane.client.label}"`,
        "missing"
      );
    }
  }
}

async function refreshComparePaneTextures() {
  if (!comparePanes.length) return;
  for (let pane of comparePanes) {
    if (pane.viewData) {
      await UpdateAll(pane.viewData, pane.resourceBase);
    }
  }
}

/* ---------- Cross-Pane Widget Matching & State Synchronization ---------- */
function getNodeRoot(node) {
  let cur = node;
  while (cur && cur.father) {
    cur = cur.father;
  }
  return cur || null;
}

function getComparePaneRoots() {
  if (!compareEnabled || !comparePanes.length) return [];
  const roots = [];
  for (let i = 0; i < comparePanes.length; i++) {
    if (comparePanes[i].viewData) {
      roots.push(comparePanes[i].viewData);
    }
  }
  return roots;
}

function getOtherPaneRoots(sourceNode) {
  if (!compareEnabled || !comparePanes.length) return [];
  const srcRoot = getNodeRoot(sourceNode);
  const roots = [];
  if (window.data && window.data !== srcRoot) {
    roots.push(window.data);
  }
  for (let i = 0; i < comparePanes.length; i++) {
    const r = comparePanes[i].viewData;
    if (r && r !== srcRoot) {
      roots.push(r);
    }
  }
  return roots;
}

function getAncestorIdChain(node) {
  const chain = [];
  let cur = node ? node.father : null;
  while (cur) {
    const id = String(cur.id || "").trim().toLowerCase();
    if (id) chain.push(id);
    cur = cur.father;
  }
  return chain;
}

function scoreAncestorChain(chainA, chainB) {
  let score = 0;
  const len = Math.min(chainA.length, chainB.length);
  for (let i = 0; i < len; i++) {
    if (chainA[i] === chainB[i]) {
      score += (len - i) * 10;
    }
  }
  return score;
}

function buildNodeIdIndex(root) {
  const map = new Map();
  if (!root) return map;
  const stack = [root];
  while (stack.length) {
    const cur = stack.pop();
    const id = String(cur.id || "").trim().toLowerCase();
    if (id) {
      let arr = map.get(id);
      if (!arr) {
        arr = [];
        map.set(id, arr);
      }
      arr.push(cur);
    }
    if (cur.children && cur.children.length) {
      for (let i = cur.children.length - 1; i >= 0; i--) {
        stack.push(cur.children[i]);
      }
    }
  }
  return map;
}

function collectNodesById(root, lowerId, idIndex) {
  if (idIndex) {
    return idIndex.get(lowerId) || [];
  }
  const results = [];
  if (!root) return results;
  const stack = [root];
  while (stack.length) {
    const cur = stack.pop();
    if (String(cur.id || "").trim().toLowerCase() === lowerId) {
      results.push(cur);
    }
    if (cur.children && cur.children.length) {
      for (let i = cur.children.length - 1; i >= 0; i--) {
        stack.push(cur.children[i]);
      }
    }
  }
  return results;
}

function matchUnnamedChildStep(stepNode, targetParent) {
  if (!stepNode || !stepNode.father || !targetParent) return null;
  const srcParent = stepNode.father;
  const srcSibs = srcParent.children || [];
  const tgtSibs = targetParent.children || [];

  // 1. Button / Progress / Trackbar state images match by reserved code
  if (
    stepNode.type === "image" &&
    (srcParent.type === "button" ||
      srcParent.type === "progress" ||
      srcParent.type === "trackbar")
  ) {
    const res = castToNumber(stepNode.reserved);
    return (
      tgtSibs.find(
        (c) => c.type === "image" && castToNumber(c.reserved) === res
      ) || null
    );
  }

  // 2. Animated image child match by animated-image order
  if (
    stepNode.type === "image" &&
    (castToNumber(stepNode.style) & 0x10000) !== 0
  ) {
    const srcAnims = srcSibs.filter(
      (c) => c.type === "image" && (castToNumber(c.style) & 0x10000) !== 0
    );
    const tgtAnims = tgtSibs.filter(
      (c) => c.type === "image" && (castToNumber(c.style) & 0x10000) !== 0
    );
    const idx = srcAnims.indexOf(stepNode);
    if (idx >= 0 && idx < tgtAnims.length) {
      return tgtAnims[idx];
    }
  }

  // 3. Unique unnamed child of same type under the matched parent
  const srcSameType = srcSibs.filter(
    (c) => c.type === stepNode.type && !String(c.id || "").trim()
  );
  const tgtSameType = tgtSibs.filter(
    (c) => c.type === stepNode.type && !String(c.id || "").trim()
  );
  if (srcSameType.length === 1 && tgtSameType.length === 1) {
    return tgtSameType[0];
  }

  // 4. Unnamed image with matching texture path
  if (stepNode.type === "image" && stepNode.texture) {
    const tex = String(stepNode.texture).replace(/\\/g, "/").toLowerCase();
    const srcTexSibs = srcSameType.filter(
      (c) => String(c.texture || "").replace(/\\/g, "/").toLowerCase() === tex
    );
    const tgtTexSibs = tgtSameType.filter(
      (c) => String(c.texture || "").replace(/\\/g, "/").toLowerCase() === tex
    );
    const idx = srcTexSibs.indexOf(stepNode);
    if (idx >= 0 && idx < tgtTexSibs.length) {
      return tgtTexSibs[idx];
    }
  }

  // 5. Unnamed string with matching text
  if (stepNode.type === "string" && stepNode.text) {
    const txt = String(stepNode.text);
    const srcTxtSibs = srcSameType.filter((c) => String(c.text || "") === txt);
    const tgtTxtSibs = tgtSameType.filter((c) => String(c.text || "") === txt);
    const idx = srcTxtSibs.indexOf(stepNode);
    if (idx >= 0 && idx < tgtTxtSibs.length) {
      return tgtTxtSibs[idx];
    }
  }

  return null;
}

function findMatchingNodeInTree(sourceNode, targetRoot, options) {
  if (!sourceNode || !targetRoot) return null;
  if (!sourceNode.father) return targetRoot;

  const allowCrossType = !!(options && options.allowCrossType);
  const targetIdIndex = options && options.targetIdIndex;
  const sourceIdIndex = options && options.sourceIdIndex;
  const srcId = String(sourceNode.id || "").trim().toLowerCase();

  if (srcId) {
    const matches = collectNodesById(targetRoot, srcId, targetIdIndex);
    if (!matches.length) return null;
    const sameType = matches.filter((n) => n.type === sourceNode.type);
    const candidates = sameType.length
      ? sameType
      : allowCrossType
      ? matches
      : [];
    if (!candidates.length) return null;
    if (candidates.length === 1) return candidates[0];

    const srcChain = getAncestorIdChain(sourceNode);
    const srcRoot = getNodeRoot(sourceNode);
    const srcPeers = collectNodesById(srcRoot, srcId, sourceIdIndex).filter(
      (n) => !sameType.length || n.type === sourceNode.type
    );
    const srcOcc = srcPeers.indexOf(sourceNode);

    let best = candidates[0];
    let bestScore = -1;
    for (let i = 0; i < candidates.length; i++) {
      const cand = candidates[i];
      let score = scoreAncestorChain(srcChain, getAncestorIdChain(cand));
      if (i === srcOcc) score += 1;
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    return best;
  }

  // Unnamed widget: walk up to nearest named ancestor or root, then step down
  const steps = [];
  let anc = sourceNode;
  while (anc && anc.father && !String(anc.id || "").trim()) {
    steps.unshift(anc);
    anc = anc.father;
  }

  const targetAnc = !anc.father
    ? targetRoot
    : findMatchingNodeInTree(anc, targetRoot, { allowCrossType: true });
  if (!targetAnc) return null;

  let curTgt = targetAnc;
  for (let i = 0; i < steps.length; i++) {
    curTgt = matchUnnamedChildStep(steps[i], curTgt);
    if (!curTgt) return null;
  }
  return curTgt;
}

function applyButtonHoverStateToOthers(btnObj, stateKey) {
  const others = getOtherPaneRoots(btnObj);
  if (!others.length) return;
  for (let i = 0; i < others.length; i++) {
    const match = findMatchingNodeInTree(btnObj, others[i]);
    if (!match || !match.div || match.div._lockedState) continue;
    const imgs = getButtonStateImages(match);
    if (!imgs.images.length) continue;
    let targetImg = imgs.normal;
    if (stateKey === "hover") targetImg = imgs.up || imgs.normal;
    else if (stateKey === "down") targetImg = imgs.down || imgs.normal;
    else if (stateKey === "disable") targetImg = imgs.disable || imgs.normal;
    showButtonState(match, targetImg);
  }
}

let treeVisibilitySyncTimer = null;

function applyPrimaryTreeVisibility() {
  $("[tree]").each(function (i, e) {
    if (e.div) {
      let $e = $(e);
      let checked =
        $e.is(":checked") || $e.attr("data-indeterminate") == "true";
      e.div.style.visibility = checked ? "" : "hidden";
    }
  });
}

function scheduleTreeVisibilitySync() {
  if (treeVisibilitySyncTimer != null) return;
  treeVisibilitySyncTimer = setTimeout(function () {
    treeVisibilitySyncTimer = null;
    applyPrimaryTreeVisibility();
    syncTreeVisibilityToComparePanes();
  }, 0);
}

function syncTreeVisibilityToComparePanes(onlyPane) {
  if (!compareEnabled || !comparePanes.length) return;
  const targets = onlyPane ? [onlyPane] : comparePanes;
  const treeInputs = $("[tree]");

  for (let p = 0; p < targets.length; p++) {
    const pane = targets[p];
    if (!pane || !pane.viewData || !pane.viewEl) continue;

    // Reset compare pane visibility to default (type=tree hidden, others visible)
    const allEls = pane.viewEl.querySelectorAll("[uif]");
    for (let k = 0; k < allEls.length; k++) {
      allEls[k].style.visibility =
        allEls[k].getAttribute("uif_type") === "tree" ? "hidden" : "";
    }

    // Apply unchecked (or explicitly checked tree) states from primary tree
    treeInputs.each(function (i, e) {
      if (!e.uif) return;
      const $e = $(e);
      const checked =
        $e.is(":checked") || $e.attr("data-indeterminate") == "true";
      if (!checked || e.uif.type === "tree") {
        const match = findMatchingNodeInTree(e.uif, pane.viewData, {
          allowCrossType: true,
        });
        if (match && match.div) {
          match.div.style.visibility = checked ? "" : "hidden";
        }
      }
    });
  }
}

function syncPrimaryStatesToComparePane(pane) {
  if (!pane || !pane.viewData || !window.data) return;

  syncTreeVisibilityToComparePanes(pane);

  const stack = [window.data];
  while (stack.length) {
    const cur = stack.pop();
    if (cur.div) {
      if (cur.type === "button" && cur.div._lockedState) {
        const match = findMatchingNodeInTree(cur, pane.viewData);
        if (match && match.div) {
          setButtonLockedState(match, cur.div._lockedState, true);
        }
      } else if (
        cur.type === "image" &&
        (castToNumber(cur.style) & 0x10000) !== 0
      ) {
        const match = findMatchingNodeInTree(cur, pane.viewData);
        if (match && match.div && getAnimatedFrames(match).length) {
          if (cur.div._animIndex != null) {
            showAnimatedFrame(match, cur.div._animIndex, true);
          }
          if (cur.div._animTimer) {
            const fps = Math.max(0.5, castToNumber(cur.animFrame) || 6);
            const matchFps = Math.max(0.5, castToNumber(match.animFrame) || 6);
            if (Math.abs(matchFps - fps) >= 0.01) {
              startImageAnimation(match, true);
            }
          }
        }
      } else if (
        cur.type === "progress" &&
        cur.div._progressPreview != null
      ) {
        const match = findMatchingNodeInTree(cur, pane.viewData);
        if (match && match.div) {
          applyProgressPreview(match, cur.div._progressPreview, true);
        }
      }
    }
    if (cur.children && cur.children.length) {
      for (let i = 0; i < cur.children.length; i++) {
        stack.push(cur.children[i]);
      }
    }
  }

  if (picked && picked.uif) {
    const match = findMatchingNodeInTree(picked.uif, pane.viewData, {
      allowCrossType: true,
    });
    if (match) {
      if (match.div) {
        $(match.div).addClass("picked");
      }
      appendSelectionOverlaysToView(pane.viewEl, pane.viewData, match);
    }
  }
}

/* ---------- Structured UIF Diff Engine ---------- */
const DIFF_PROPS = [
  { key: "x", cat: "layout", type: "num" },
  { key: "y", cat: "layout", type: "num" },
  { key: "width", cat: "layout", type: "num" },
  { key: "height", cat: "layout", type: "num" },
  { key: "mov_x", cat: "layout", type: "num" },
  { key: "mov_y", cat: "layout", type: "num" },
  { key: "mov_width", cat: "layout", type: "num" },
  { key: "mov_height", cat: "layout", type: "num" },
  { key: "click_x", cat: "layout", type: "num" },
  { key: "click_y", cat: "layout", type: "num" },
  { key: "click_width", cat: "layout", type: "num" },
  { key: "click_height", cat: "layout", type: "num" },
  { key: "text", cat: "text", type: "str" },
  { key: "font", cat: "text", type: "str" },
  { key: "fontSize", cat: "text", type: "num" },
  { key: "fontFlags", cat: "text", type: "num" },
  { key: "color", cat: "text", type: "color" },
  { key: "lineSpacing", cat: "text", type: "num" },
  { key: "fontBold", cat: "text", type: "num" },
  { key: "fontItalic", cat: "text", type: "num" },
  { key: "texture", cat: "texture", type: "str" },
  { key: "crop", cat: "texture", type: "crop" },
  { key: "animFrame", cat: "texture", type: "float" },
  { key: "style", cat: "other", type: "num" },
  { key: "reserved", cat: "other", type: "num" },
  { key: "tooltip", cat: "other", type: "str" },
  { key: "areaType", cat: "other", type: "num" },
  { key: "sndOpen", cat: "other", type: "str" },
  { key: "sndClose", cat: "other", type: "str" },
  { key: "sndOn", cat: "other", type: "str" },
  { key: "sndClick", cat: "other", type: "str" },
  { key: "sndTyping", cat: "other", type: "str" },
  { key: "format", cat: "other", type: "num" },
  { key: "extra", cat: "other", type: "num" },
];

function diffNormValue(node, spec) {
  const raw = node ? node[spec.key] : undefined;
  if (spec.type === "num") return castToNumber(raw);
  if (spec.type === "float") return Math.round(castToNumber(raw) * 10000) / 10000;
  if (spec.type === "str") return raw == null ? "" : String(raw);
  if (spec.type === "color") {
    if (!Array.isArray(raw)) return null;
    return raw.map((n) => castToNumber(n)).join(",");
  }
  if (spec.type === "crop") {
    if (!raw) return null;
    const r = (v) => Math.round(castToNumber(v) * 1e6) / 1e6;
    return `${r(raw.left)}, ${r(raw.top)}, ${r(raw.right)}, ${r(raw.bottom)}`;
  }
  return raw;
}

function formatDiffVal(val, spec) {
  if (val === null || val === undefined || val === "") return "(empty)";
  if (spec.type === "str") return JSON.stringify(val);
  if (spec.type === "color") return `rgba(${val})`;
  if (spec.type === "crop") return `[${val}]`;
  return String(val);
}

function widgetLabel(node, indexInType) {
  let base = node.type || "node";
  if (node.id) return `${base}#${node.id}`;
  if (node.type === "image" && node.reserved != null) {
    const names = ["normal", "down", "hover", "disable"];
    if (names[node.reserved]) return `${base}[${names[node.reserved]}]`;
  }
  return indexInType != null ? `${base}[${indexInType}]` : base;
}

function summarizeWidget(node) {
  const parts = [];
  if (node.width || node.height) {
    parts.push(`rect(${castToNumber(node.x)}, ${castToNumber(node.y)}, ${castToNumber(node.width)}×${castToNumber(node.height)})`);
  }
  if (node.text) parts.push(`text=${JSON.stringify(node.text)}`);
  if (node.texture) parts.push(`tex=${node.texture}`);
  return parts.join(" | ") || node.type;
}

function diffUifTrees(rootA, rootB) {
  const entries = [];

  function comparePair(a, b, pathStr, primaryTrail) {
    const propDiffs = [];
    for (let spec of DIFF_PROPS) {
      const va = diffNormValue(a, spec);
      const vb = diffNormValue(b, spec);
      if (va !== vb) {
        propDiffs.push({
          key: spec.key,
          cat: spec.cat,
          a: formatDiffVal(va, spec),
          b: formatDiffVal(vb, spec),
        });
      }
    }
    if (propDiffs.length) {
      entries.push({
        kind: "changed",
        path: pathStr,
        type: a.type,
        id: a.id || b.id || "",
        primaryTrail,
        props: propDiffs,
      });
    }

    const listA = Array.isArray(a.children) ? a.children : [];
    const listB = Array.isArray(b.children) ? b.children : [];
    const usedA = new Set();
    const usedB = new Set();
    const pairs = [];

    // Pass 1: Match by non-empty id (case-insensitive)
    for (let i = 0; i < listA.length; i++) {
      const idA = (listA[i].id || "").toLowerCase();
      if (!idA) continue;
      for (let j = 0; j < listB.length; j++) {
        if (usedB.has(j)) continue;
        const idB = (listB[j].id || "").toLowerCase();
        if (idB && idA === idB && listA[i].type === listB[j].type) {
          usedA.add(i);
          usedB.add(j);
          pairs.push([i, j]);
          break;
        }
      }
    }

    // Pass 2: Match unnamed children by (type, reserved)
    for (let i = 0; i < listA.length; i++) {
      if (usedA.has(i)) continue;
      const resA = castToNumber(listA[i].reserved);
      for (let j = 0; j < listB.length; j++) {
        if (usedB.has(j)) continue;
        if (
          listA[i].type === listB[j].type &&
          castToNumber(listB[j].reserved) === resA &&
          (!listA[i].id && !listB[j].id)
        ) {
          usedA.add(i);
          usedB.add(j);
          pairs.push([i, j]);
          break;
        }
      }
    }

    // Pass 3: Match remaining by same type in order
    for (let i = 0; i < listA.length; i++) {
      if (usedA.has(i)) continue;
      for (let j = 0; j < listB.length; j++) {
        if (usedB.has(j)) continue;
        if (listA[i].type === listB[j].type) {
          usedA.add(i);
          usedB.add(j);
          pairs.push([i, j]);
          break;
        }
      }
    }

    const typeCountersA = {};
    for (let [i, j] of pairs) {
      const ca = listA[i];
      const cb = listB[j];
      const idx = typeCountersA[ca.type] || 0;
      typeCountersA[ca.type] = idx + 1;
      const childPath = `${pathStr} > ${widgetLabel(ca, idx)}`;
      comparePair(ca, cb, childPath, primaryTrail.concat(i));
    }

    for (let i = 0; i < listA.length; i++) {
      if (usedA.has(i)) continue;
      const ca = listA[i];
      entries.push({
        kind: "removed",
        path: `${pathStr} > ${widgetLabel(ca, i)}`,
        type: ca.type,
        id: ca.id || "",
        primaryTrail: primaryTrail.concat(i),
        summary: summarizeWidget(ca),
      });
    }

    for (let j = 0; j < listB.length; j++) {
      if (usedB.has(j)) continue;
      const cb = listB[j];
      entries.push({
        kind: "added",
        path: `${pathStr} > ${widgetLabel(cb, j)}`,
        type: cb.type,
        id: cb.id || "",
        primaryTrail: null,
        summary: summarizeWidget(cb),
      });
    }
  }

  comparePair(rootA, rootB, widgetLabel(rootA), []);

  let changedCount = 0;
  let addedCount = 0;
  let removedCount = 0;
  for (let e of entries) {
    if (e.kind === "changed") changedCount++;
    else if (e.kind === "added") addedCount++;
    else if (e.kind === "removed") removedCount++;
  }

  return {
    entries,
    total: entries.length,
    changedCount,
    addedCount,
    removedCount,
  };
}

function findPrimaryNodeByCanonicalTrail(trail) {
  if (!window.data || !Array.isArray(trail)) return null;
  let cur = window.data;
  for (let canonicalIdx of trail) {
    if (!cur.children || !cur.children.length) return null;
    // window.data children are reversed relative to canonical getJSON order
    const revIdx = cur.children.length - 1 - canonicalIdx;
    cur = cur.children[revIdx];
    if (!cur) return null;
  }
  return cur;
}

function updateComparePaneDiff(pane, skipInlineRefresh) {
  if (!window.data || !pane.rawData) {
    pane.lastDiff = null;
    pane.diffBtn.disabled = true;
    pane.diffBtn.textContent = "Diff";
    pane.diffBtn.className = "button small secondary compare-diff-btn";
    if (!skipInlineRefresh) {
      refreshTreeDiffIndicators();
      refreshControlsDiffIndicators();
    }
    return;
  }

  const canonicalPrimary = getJSON(window.data);
  const diff = diffUifTrees(canonicalPrimary, pane.rawData);
  pane.lastDiff = diff;
  pane.diffBtn.disabled = false;

  if (diff.total === 0) {
    pane.diffBtn.textContent = "✓ Same";
    pane.diffBtn.className = "button small success compare-diff-btn";
  } else {
    pane.diffBtn.textContent = `Diff (${diff.total})`;
    pane.diffBtn.className = "button small warning compare-diff-btn";
  }
  if (!skipInlineRefresh) {
    refreshTreeDiffIndicators();
    refreshControlsDiffIndicators();
  }
}

function refreshAllCompareDiffs() {
  for (let pane of comparePanes) {
    if (pane.rawData) {
      updateComparePaneDiff(pane, true);
    }
  }
  refreshTreeDiffIndicators();
  refreshControlsDiffIndicators();
}

/* ---------- Inline Tree & Property Diff Indicators + Focus Tooltip ---------- */
const propDiffTooltipEl = document.getElementById("prop-diff-tooltip");
let activeDiffCtrlEl = null;
let activeDiffAnchorEl = null;
let activeDiffViaHover = false;
let hoveringPropDiffTooltip = false;
let propDiffHideTimer = null;

function getActiveComparePanesWithData() {
  if (!compareEnabled || !comparePanes.length) return [];
  return comparePanes.filter((p) => p && p.viewData);
}

function getNodePropDiffKeys(nodeA, nodeB) {
  const keys = [];
  for (let i = 0; i < DIFF_PROPS.length; i++) {
    const spec = DIFF_PROPS[i];
    if (diffNormValue(nodeA, spec) !== diffNormValue(nodeB, spec)) {
      keys.push(spec.key);
    }
  }
  return keys;
}

function refreshTreeDiffIndicators() {
  $(".tree .tree-diff-badge, .tree .tree-diff-dot").remove();
  if (!window.data) return;

  const activePanes = getActiveComparePanesWithData();
  if (!activePanes.length) return;

  const srcIdIndex = buildNodeIdIndex(window.data);
  const paneEntries = activePanes.map((pane) => ({
    pane,
    idIndex: buildNodeIdIndex(pane.viewData),
  }));

  function evaluateNode(node) {
    let anyChildDiff = false;
    if (node.children && node.children.length) {
      for (let i = 0; i < node.children.length; i++) {
        if (evaluateNode(node.children[i])) {
          anyChildDiff = true;
        }
      }
    }

    const diffParts = [];
    const missingClients = [];
    const allDiffKeys = new Set();

    for (let i = 0; i < paneEntries.length; i++) {
      const { pane, idIndex } = paneEntries[i];
      const match = findMatchingNodeInTree(node, pane.viewData, {
        allowCrossType: true,
        sourceIdIndex: srcIdIndex,
        targetIdIndex: idIndex,
      });
      if (!match) {
        missingClients.push(pane.client.label);
      } else {
        const keys = getNodePropDiffKeys(node, match);
        if (keys.length) {
          keys.forEach((k) => allDiffKeys.add(k));
          diffParts.push(`${pane.client.label}: ${keys.join(", ")}`);
        }
      }
    }

    const hasOwnDiff = allDiffKeys.size > 0 || missingClients.length > 0;
    if (node.tree) {
      const $cap = node.tree.children("span.caption");
      if ($cap.length) {
        if (allDiffKeys.size > 0) {
          const tipLines = diffParts.slice();
          if (missingClients.length) {
            tipLines.push(`Not in: ${missingClients.join(", ")}`);
          }
          const label = allDiffKeys.size > 1 ? `≠${allDiffKeys.size}` : "≠";
          $(`<span class="tree-diff-badge"></span>`)
            .text(label)
            .attr("title", tipLines.join("\n"))
            .appendTo($cap);
        } else if (missingClients.length > 0) {
          $(`<span class="tree-diff-badge missing">−</span>`)
            .attr("title", `Not present in: ${missingClients.join(", ")}`)
            .appendTo($cap);
        } else if (anyChildDiff) {
          $(`<span class="tree-diff-dot"></span>`)
            .attr("title", "Contains child element(s) with differences")
            .appendTo($cap);
        }
      }
    }

    return hasOwnDiff || anyChildDiff;
  }

  evaluateNode(window.data);
}

function formatTextDiffDisplay(str) {
  if (str === "") return "(empty)";
  if (/^\s|\s$/.test(str)) {
    return `"${str.replace(/ /g, "·").replace(/\t/g, "→")}"`;
  }
  return `"${str}"`;
}

function readControlDescriptor(ctrlEl) {
  const $ctrl = $(ctrlEl);
  const $row = $ctrl.closest(".row");
  const $frame = $ctrl.closest(".frame");
  const key = $ctrl.attr("key") || "";
  const tag = (ctrlEl.tagName || "").toLowerCase();
  const type = tag === "select" ? "select" : ($ctrl.attr("type") || "text").toLowerCase();
  const bitAttr = $ctrl.attr("data-bit");
  const maskAttr = $ctrl.attr("data-mask");
  const category = $frame.attr("data-category") || "";
  const captionEl = $row.find(".cell-5").clone();
  captionEl.find(".prop-diff-badge").remove();
  const caption = captionEl.text().trim() || key;

  return {
    key,
    type,
    bit: bitAttr != null ? Number(bitAttr) >>> 0 : null,
    mask: maskAttr != null ? Number(maskAttr) >>> 0 : null,
    category,
    caption,
    readonly: $ctrl.prop("readonly") || $ctrl.prop("disabled"),
    ctrlEl,
  };
}

function extractControlFieldValue(node, desc) {
  if (desc.bit != null) {
    const flags = castToNumber(access(node, desc.key)) >>> 0;
    const on = (flags & desc.bit) !== 0;
    return {
      raw: on,
      norm: on,
      display: on ? "Enabled" : "Disabled",
    };
  }

  if (desc.mask != null) {
    const flags = castToNumber(access(node, desc.key)) >>> 0;
    const masked = (flags & desc.mask) >>> 0;
    let label = `0x${masked.toString(16)}`;
    const $opt = $(desc.ctrlEl).find(`option[value="${masked}"]`);
    if ($opt.length) {
      label = $opt.text();
    } else if ($(desc.ctrlEl).find("option").length) {
      label = `${$(desc.ctrlEl).find("option").first().text()} (raw 0x${masked.toString(16)})`;
    }
    return {
      raw: masked,
      norm: masked,
      display: label,
    };
  }

  if (desc.type === "color") {
    const raw = access(node, desc.key);
    const c = Array.isArray(raw)
      ? [
          castToNumber(raw[0]),
          castToNumber(raw[1]),
          castToNumber(raw[2]),
          raw[3] != null ? castToNumber(raw[3]) : 255,
        ]
      : [255, 255, 255, 255];
    const alpha = Math.round((c[3] / 255) * 100) / 100;
    return {
      raw: c,
      norm: c.join(","),
      display: `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`,
      color: c,
    };
  }

  if (desc.type === "number") {
    const num = castToNumber(access(node, desc.key));
    const isFloat = desc.key.startsWith("crop.") || desc.key === "animFrame";
    const norm = isFloat ? Math.round(num * 1e6) / 1e6 : num;
    let display = isFloat ? String(Math.round(num * 1e6) / 1e6) : String(num);
    if (desc.key.startsWith("crop.") && node.div && node.div._textureSize) {
      const isX = desc.key === "crop.left" || desc.key === "crop.right";
      const dim = isX ? node.div._textureSize.width : node.div._textureSize.height;
      display += ` (${Math.round(num * dim)}px)`;
    }
    return { raw: num, norm, display };
  }

  const raw = access(node, desc.key);
  const str = raw == null ? "" : String(raw);
  return {
    raw: str,
    norm: str,
    display: formatTextDiffDisplay(str),
  };
}

function computeControlFieldDiffs(uif, desc, matchedPanes) {
  if (!uif || !desc || !desc.key || !matchedPanes.length) return [];
  const valA = extractControlFieldValue(uif, desc);
  const diffs = [];

  for (let i = 0; i < matchedPanes.length; i++) {
    const { pane, match } = matchedPanes[i];
    if (!match) continue;
    const valB = extractControlFieldValue(match, desc);
    if (valA.norm !== valB.norm) {
      let delta = null;
      if (
        desc.type === "number" &&
        desc.bit == null &&
        desc.mask == null &&
        !desc.key.startsWith("crop.") &&
        desc.key !== "style"
      ) {
        const d = Math.round((valB.raw - valA.raw) * 1000) / 1000;
        if (d !== 0) delta = d > 0 ? `+${d}` : String(d);
      }
      diffs.push({
        clientLabel: pane.client.label,
        clientDir: pane.client.dir,
        file: pane.currentFile,
        raw: valB.raw,
        display: valB.display,
        color: valB.color || null,
        delta,
      });
    }
  }

  return diffs;
}

function applyDiffValueToControl(ctrlEl, desc, rawVal) {
  if (!ctrlEl || !desc || desc.readonly) return;
  const $ctrl = $(ctrlEl);
  if (desc.bit != null) {
    $ctrl.prop("checked", !!rawVal).trigger("change");
  } else if (desc.mask != null) {
    $ctrl.val(String(rawVal)).trigger("change");
  } else if (desc.type === "color" && Array.isArray(rawVal)) {
    const a = rawVal[3] != null ? rawVal[3] / 255 : 1;
    $ctrl.spectrum("set", `rgba(${rawVal[0]}, ${rawVal[1]}, ${rawVal[2]}, ${a})`);
    $ctrl.trigger("change");
  } else {
    $ctrl.val(rawVal == null ? "" : String(rawVal)).trigger("change");
  }
}

function repositionPropDiffTooltip() {
  if (!propDiffTooltipEl || !propDiffTooltipEl.classList.contains("open") || !activeDiffAnchorEl) {
    return;
  }
  if (!document.body.contains(activeDiffAnchorEl)) {
    hidePropDiffTooltip();
    return;
  }

  const otherHalf = document.querySelector(".other-half");
  const rect = activeDiffAnchorEl.getBoundingClientRect();
  if (otherHalf) {
    const halfRect = otherHalf.getBoundingClientRect();
    if (rect.bottom < halfRect.top || rect.top > halfRect.bottom) {
      hidePropDiffTooltip();
      return;
    }
  }

  const tipW = propDiffTooltipEl.offsetWidth || 260;
  const tipH = propDiffTooltipEl.offsetHeight || 64;
  let left = rect.right + 12;
  if (left + tipW > window.innerWidth - 12) {
    left = Math.max(12, window.innerWidth - tipW - 12);
  }
  const anchorMidY = rect.top + rect.height / 2;
  let top = Math.round(anchorMidY - tipH / 2);
  top = Math.max(54, Math.min(window.innerHeight - tipH - 12, top));

  const arrowTop = Math.max(10, Math.min(tipH - 22, Math.round(anchorMidY - top - 6)));
  propDiffTooltipEl.style.left = left + "px";
  propDiffTooltipEl.style.top = top + "px";
  propDiffTooltipEl.style.setProperty("--arrow-top", arrowTop + "px");
}

function hidePropDiffTooltip() {
  if (propDiffHideTimer) {
    clearTimeout(propDiffHideTimer);
    propDiffHideTimer = null;
  }
  activeDiffCtrlEl = null;
  activeDiffAnchorEl = null;
  activeDiffViaHover = false;
  if (propDiffTooltipEl) {
    propDiffTooltipEl.classList.remove("open");
    propDiffTooltipEl.setAttribute("aria-hidden", "true");
  }
}

function scheduleHidePropDiffTooltip() {
  if (propDiffHideTimer) clearTimeout(propDiffHideTimer);
  propDiffHideTimer = setTimeout(function () {
    propDiffHideTimer = null;
    if (hoveringPropDiffTooltip) return;
    if (activeDiffCtrlEl && document.activeElement === activeDiffCtrlEl) return;
    hidePropDiffTooltip();
  }, 120);
}

function showPropDiffTooltipForControl(ctrlEl, anchorEl, options) {
  if (!propDiffTooltipEl || !ctrlEl) return;
  const diffs = ctrlEl._propDiffs;
  const desc = ctrlEl._propDesc;
  if (!diffs || !diffs.length || !desc) {
    if (activeDiffCtrlEl === ctrlEl) hidePropDiffTooltip();
    return;
  }

  if (propDiffHideTimer) {
    clearTimeout(propDiffHideTimer);
    propDiffHideTimer = null;
  }

  activeDiffCtrlEl = ctrlEl;
  activeDiffAnchorEl = anchorEl || ctrlEl;
  activeDiffViaHover = !!(options && options.hover);

  const fieldTitle = desc.category
    ? `${desc.category}.${desc.caption}`
    : desc.caption;
  const countLabel =
    diffs.length === 1 ? "1 client differs" : `${diffs.length} clients differ`;

  const rowsHtml = diffs
    .map((d, idx) => {
      const swatchHtml = d.color
        ? `<span class="prop-diff-tip-swatch" style="background: rgba(${d.color[0]}, ${d.color[1]}, ${d.color[2]}, ${d.color[3] / 255})"></span>`
        : "";
      const deltaHtml = d.delta
        ? `<span class="prop-diff-tip-delta">(${escapeHtmlAttr(d.delta)})</span>`
        : "";
      const useBtnHtml = desc.readonly
        ? ""
        : `<button type="button" class="prop-diff-use-btn" data-diff-idx="${idx}" title="Apply ${escapeHtmlAttr(d.clientLabel)} value">Use</button>`;
      return `<div class="prop-diff-tip-row">
        <span class="prop-diff-tip-client" title="${escapeHtmlAttr(d.file || "")}">${escapeHtmlAttr(d.clientLabel)}</span>
        ${swatchHtml}
        <span class="prop-diff-tip-val">${escapeHtmlAttr(d.display)}${deltaHtml}</span>
        ${useBtnHtml}
      </div>`;
    })
    .join("");

  propDiffTooltipEl.innerHTML =
    `<div class="prop-diff-tip-head">` +
    `<span class="prop-diff-tip-field">${escapeHtmlAttr(fieldTitle)}</span>` +
    `<span>${countLabel}</span>` +
    `</div>` +
    `<div class="prop-diff-tip-rows">${rowsHtml}</div>`;

  propDiffTooltipEl.classList.add("open");
  propDiffTooltipEl.setAttribute("aria-hidden", "false");
  repositionPropDiffTooltip();
}

function refreshControlsDiffIndicators() {
  const $controls = $(".controls");
  $controls.find(".controls-missing-banner").remove();
  $controls.find(".frame-diff-pill").remove();
  $controls.find(".prop-diff-badge").remove();
  $controls.find(".row.prop-row-diff").removeClass("prop-row-diff");
  $controls.find("input[key], select[key]").each(function () {
    this._propDiffs = null;
    this._propDesc = null;
  });

  if (!picked || !picked.uif) {
    hidePropDiffTooltip();
    return;
  }

  const activePanes = getActiveComparePanesWithData();
  if (!activePanes.length) {
    hidePropDiffTooltip();
    return;
  }

  const uif = picked.uif;
  const matchedPanes = [];
  const missingLabels = [];
  for (let i = 0; i < activePanes.length; i++) {
    const pane = activePanes[i];
    const match = findMatchingNodeInTree(uif, pane.viewData, {
      allowCrossType: true,
    });
    if (match) {
      matchedPanes.push({ pane, match });
    } else {
      missingLabels.push(pane.client.label);
    }
  }

  if (missingLabels.length) {
    $(`<div class="controls-missing-banner"></div>`)
      .text(`Not present in: ${missingLabels.join(", ")}`)
      .prependTo($controls);
  }

  $controls.find(".frame").each(function () {
    const $frame = $(this);
    let frameDiffCount = 0;

    $frame.find("input[key], select[key]").each(function () {
      const desc = readControlDescriptor(this);
      const diffs = computeControlFieldDiffs(uif, desc, matchedPanes);
      this._propDesc = desc;
      this._propDiffs = diffs;

      if (diffs.length) {
        frameDiffCount++;
        const $row = $(this).closest(".row");
        $row.addClass("prop-row-diff");
        const summary = diffs
          .map((d) => `${d.clientLabel}: ${d.display}`)
          .join("\n");
        const $badge = $(`<span class="prop-diff-badge">≠</span>`)
          .attr("title", summary);
        $badge[0]._targetCtrl = this;
        $row.find(".cell-5").append($badge);
      }
    });

    if (frameDiffCount > 0) {
      const $heading = $frame.children(".heading");
      $(`<span class="frame-diff-pill"></span>`)
        .text(`${frameDiffCount} ≠`)
        .attr("title", `${frameDiffCount} differing field(s) in compared client(s)`)
        .appendTo($heading);
    }
  });

  if (activeDiffCtrlEl) {
    if (
      document.body.contains(activeDiffCtrlEl) &&
      activeDiffCtrlEl._propDiffs &&
      activeDiffCtrlEl._propDiffs.length
    ) {
      showPropDiffTooltipForControl(activeDiffCtrlEl, activeDiffAnchorEl, {
        hover: activeDiffViaHover,
      });
    } else {
      hidePropDiffTooltip();
    }
  }
}

(function initPropDiffTooltipEvents() {
  if (!propDiffTooltipEl) return;

  $(".controls").on("focusin", "input[key], select[key]", function () {
    if (this._propDiffs && this._propDiffs.length) {
      showPropDiffTooltipForControl(this, this, { hover: false });
    } else {
      hidePropDiffTooltip();
    }
  });

  $(".controls").on("focusout", "input[key], select[key]", function () {
    if (activeDiffCtrlEl === this) {
      scheduleHidePropDiffTooltip();
    }
  });

  $(".controls").on("mouseenter click", ".prop-diff-badge", function () {
    const ctrl = this._targetCtrl;
    if (!ctrl || !ctrl._propDiffs || !ctrl._propDiffs.length) return;
    let anchor = ctrl;
    if ($(ctrl).attr("type") === "color") {
      const $rep = $(ctrl).siblings(".sp-replacer");
      if ($rep.length) anchor = $rep[0];
    }
    showPropDiffTooltipForControl(ctrl, anchor, { hover: true });
  });

  $(".controls").on("mouseleave", ".prop-diff-badge", function () {
    if (activeDiffViaHover) {
      scheduleHidePropDiffTooltip();
    }
  });

  $(".controls").on("mouseenter click", ".sp-replacer", function () {
    const $colorInput = $(this).siblings('input[type="color"][key]');
    if (!$colorInput.length) return;
    const ctrl = $colorInput[0];
    if (ctrl._propDiffs && ctrl._propDiffs.length) {
      showPropDiffTooltipForControl(ctrl, this, { hover: true });
    }
  });

  $(".controls").on("mouseleave", ".sp-replacer", function () {
    if (activeDiffViaHover) {
      scheduleHidePropDiffTooltip();
    }
  });

  propDiffTooltipEl.addEventListener("mouseenter", function () {
    hoveringPropDiffTooltip = true;
    if (propDiffHideTimer) {
      clearTimeout(propDiffHideTimer);
      propDiffHideTimer = null;
    }
  });

  propDiffTooltipEl.addEventListener("mouseleave", function () {
    hoveringPropDiffTooltip = false;
    scheduleHidePropDiffTooltip();
  });

  propDiffTooltipEl.addEventListener("mousedown", function (e) {
    const btn = e.target.closest(".prop-diff-use-btn");
    if (!btn || !activeDiffCtrlEl || !activeDiffCtrlEl._propDiffs) return;
    e.preventDefault();
    const idx = Number(btn.getAttribute("data-diff-idx"));
    const entry = activeDiffCtrlEl._propDiffs[idx];
    if (entry) {
      applyDiffValueToControl(activeDiffCtrlEl, activeDiffCtrlEl._propDesc, entry.raw);
    }
  });

  $(".other-half").on("scroll", repositionPropDiffTooltip);
  window.addEventListener("resize", repositionPropDiffTooltip);
})();

/* ---------- Diff Modal UI ---------- */
const diffModalEl = document.getElementById("diff-modal");
const diffMetaEl = document.getElementById("diff-modal-meta");
const diffSummaryEl = document.getElementById("diff-summary-badges");
const diffListEl = document.getElementById("diff-list");
const diffCatSelectEl = document.getElementById("diff-cat-filter");
const diffSearchEl = document.getElementById("diff-search");

let activeDiffPane = null;
let diffKindFilter = "all";

function renderDiffModalList() {
  if (!activeDiffPane || !activeDiffPane.lastDiff || !diffListEl) return;
  const diff = activeDiffPane.lastDiff;
  const catFilter = diffCatSelectEl ? diffCatSelectEl.value : "all";
  const query = (diffSearchEl ? diffSearchEl.value : "").trim().toLowerCase();

  if (diff.total === 0) {
    diffSummaryEl.innerHTML = `<span class="diff-pill same">✓ Identical</span>`;
    diffListEl.innerHTML = `<div class="diff-empty">No differences found between these two UIF files.</div>`;
    return;
  }

  diffSummaryEl.innerHTML =
    `<span class="diff-pill changed">~${diff.changedCount}</span>` +
    `<span class="diff-pill added">+${diff.addedCount}</span>` +
    `<span class="diff-pill removed">-${diff.removedCount}</span>`;

  const frag = document.createDocumentFragment();
  let shown = 0;

  for (let entry of diff.entries) {
    if (diffKindFilter !== "all" && entry.kind !== diffKindFilter) continue;

    let props = entry.props || [];
    if (entry.kind === "changed" && catFilter !== "all") {
      props = props.filter((p) => p.cat === catFilter);
      if (!props.length) continue;
    }

    if (query) {
      const hay =
        entry.path.toLowerCase() +
        " " +
        (entry.summary || "").toLowerCase() +
        " " +
        props.map((p) => `${p.key} ${p.a} ${p.b}`).join(" ").toLowerCase();
      if (!hay.includes(query)) continue;
    }

    shown++;
    const card = document.createElement("div");
    card.className = "diff-card " + entry.kind;

    const head = document.createElement("div");
    head.className =
      "diff-card-head" + (entry.primaryTrail ? " clickable" : "");
    head.innerHTML =
      `<span class="diff-kind-tag ${entry.kind}">${entry.kind}</span>` +
      `<span>${escapeHtmlAttr(entry.path)}</span>`;

    if (entry.primaryTrail) {
      head.title = "Click to select this widget in Primary editor";
      head.addEventListener("click", function () {
        const node = findPrimaryNodeByCanonicalTrail(entry.primaryTrail);
        if (node && node.div && typeof node.div.onclick === "function") {
          closeDiffModal();
          node.div.onclick({ stopPropagation() {} });
        }
      });
    }

    card.appendChild(head);

    const body = document.createElement("div");
    body.className = "diff-props";

    if (entry.kind === "changed") {
      for (let p of props) {
        const row = document.createElement("div");
        row.className = "diff-prop-row";
        row.innerHTML =
          `<span class="diff-prop-name">${escapeHtmlAttr(p.key)}</span>` +
          `<span class="diff-val-a">${escapeHtmlAttr(p.a)}</span>` +
          `<span class="diff-arrow">→</span>` +
          `<span class="diff-val-b">${escapeHtmlAttr(p.b)}</span>`;
        body.appendChild(row);
      }
    } else {
      const row = document.createElement("div");
      row.className = entry.kind === "added" ? "diff-val-b" : "diff-val-a";
      row.textContent = entry.summary || "";
      body.appendChild(row);
    }

    card.appendChild(body);
    frag.appendChild(card);
  }

  diffListEl.innerHTML = "";
  if (shown === 0) {
    diffListEl.innerHTML = `<div class="diff-empty">No differences match the current filter.</div>`;
  } else {
    diffListEl.appendChild(frag);
  }
}

function openDiffModal(pane) {
  if (!diffModalEl || !pane) return;
  updateComparePaneDiff(pane);
  if (!pane.lastDiff) return;
  activeDiffPane = pane;
  diffKindFilter = "all";
  $("#diff-kind-filters button")
    .removeClass("primary")
    .addClass("secondary")
    .filter('[data-kind="all"]')
    .removeClass("secondary")
    .addClass("primary");
  if (diffCatSelectEl) diffCatSelectEl.value = "all";
  if (diffSearchEl) diffSearchEl.value = "";

  const primaryLabel = allClients[0] ? allClients[0].label : "Primary";
  diffMetaEl.textContent = `[${primaryLabel}] ${window.selectedFile || ""} ↔ [${pane.client.label}] ${pane.currentFile || ""}`;
  renderDiffModalList();
  diffModalEl.classList.add("open");
}

function closeDiffModal() {
  if (!diffModalEl) return;
  diffModalEl.classList.remove("open");
  activeDiffPane = null;
}

if (diffModalEl) {
  $(".diff-modal-close").on("click", closeDiffModal);
  diffModalEl.addEventListener("mousedown", function (e) {
    if (e.target === diffModalEl) closeDiffModal();
  });
  $("#diff-kind-filters").on("click", "button", function () {
    diffKindFilter = this.getAttribute("data-kind") || "all";
    $("#diff-kind-filters button")
      .removeClass("primary")
      .addClass("secondary");
    $(this).removeClass("secondary").addClass("primary");
    renderDiffModalList();
  });
  $(diffCatSelectEl).on("change", renderDiffModalList);
  $(diffSearchEl).on("input", renderDiffModalList);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && diffModalEl.classList.contains("open")) {
      e.preventDefault();
      closeDiffModal();
    }
  });
}
