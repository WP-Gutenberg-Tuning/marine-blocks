# vipafood.com — React #130 trong Block Editor

- **Target:** https://vipafood.com/wp-admin/ (mở sửa Page / Post / Product)
- **Triệu chứng:** Console `Minified React error #130` với `args[]=undefined` — React đang render một component type `undefined` (không phải lỗi PHP fatal).
- **Source of truth pitfall:** `.context/PITFALLS.md` **DP-06, DP-16, DP-19, DP-20**
- **Status:** Chờ human onsite sau deploy build mới

## Preconditions

1. Upload **cả hai** file sau mỗi lần `npm run build` plugin (thiếu một trong hai là nguyên nhân đã gặp onsite):
   - `wp-content/plugins/skvn-marine-blocks/build/index.ts.js`
   - `wp-content/plugins/skvn-marine-blocks/build/index.ts.asset.php`
2. Hard refresh editor (Ctrl+Shift+R) hoặc mở tab ẩn danh admin.
3. DevTools → Console, bật **Preserve log**.

## Bước 0 — Decoder (1 phút)

Mở: https://reactjs.org/docs/error-decoder.html?invariant=130&args[]=undefined&args[]=

Ý nghĩa: *Element type is invalid: expected a string or a class/function but got: undefined.*

## Bước 1 — Deploy & dependency fingerprint (paste console)

```js
(async () => {
  const base = location.origin + "/wp-content/plugins/skvn-marine-blocks/build/";
  const bust = "?nocache=" + Date.now();
  const [jsR, assetR] = await Promise.all([
    fetch(base + "index.ts.js" + bust),
    fetch(base + "index.ts.asset.php" + bust),
  ]);
  const js = jsR.ok ? await jsR.text() : "";
  const assetText = assetR.ok ? await assetR.text() : "";
  const depsMatch = assetText.match(/'dependencies'\s*=>\s*array\s*\(([^)]*)\)/);
  const deps = depsMatch
    ? [...depsMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
    : [];
  return {
    js_http: jsR.status,
    asset_http: assetR.status,
    deps_ok: assetR.ok,
    deps_count: deps.length,
    has_wp_editor: deps.includes("wp-editor"),
    has_wp_edit_post: deps.includes("wp-edit-post"),
    has_wp_block_editor: deps.includes("wp-block-editor"),
    dp19_resolver: js.includes("PluginDocumentSettingPanel"),
    dp20_block_menu: js.includes("BlockSettingsMenuControls"),
    dp20_plugin_sidebar: js.includes("PluginSidebar"),
  };
})();
```

**PASS deploy:** `asset_http === 200`, `deps_count > 0`, `has_wp_block_editor === true`.  
**FAIL đã biết:** `asset_http === 404` → WordPress có thể enqueue bundle **không dependency** → race → #130 (DP-20).

## Bước 2 — API WordPress (sau khi editor đã load)

```js
({
  wp_editor_panel: typeof wp?.editor?.PluginDocumentSettingPanel,
  wp_editPost_panel: typeof wp?.editPost?.PluginDocumentSettingPanel,
  wp_components_panel: typeof wp?.components?.PluginDocumentSettingPanel,
  block_menu_fill: typeof wp?.blockEditor?.BlockSettingsMenuControls,
  plugin_sidebar: typeof wp?.editor?.PluginSidebar,
  panel_gradient: typeof wp?.blockEditor?.__experimentalPanelColorGradientSettings,
  focal_point: typeof wp?.components?.FocalPointPicker,
  link_control: typeof wp?.blockEditor?.__experimentalLinkControl,
})();
```

WP 6.6+: `wp_editor_panel === "function"`, `wp_components_panel === "undefined"` là **bình thường**.

## Bước 3 — Gắn surface với hành vi (quan trọng)

Ghi **đúng thao tác** trước khi #130 xuất hiện (stack minify không cho tên component):

| Thao tác human | Nghi ngờ | Bisect nhanh (reload editor trước mỗi vòng) |
|----------------|----------|---------------------------------------------|
| Mở editor page/post, chưa click gì | Deps / bundle cũ | Bước 1 + xóa cache plugin/host |
| Chọn block → **Options (⋮)** trên toolbar block | Document panels product, design sidebar, block content menu | `wp.plugins.unregisterPlugin('skvn-marine-product-design')` … (từng cái) |
| Mở sidebar **Marine Blocks** | `skvn-marine-design` | `unregisterPlugin('skvn-marine-design')` |
| Sửa **sản phẩm Woo** Document sidebar | PDP / Product design panels | `unregisterPlugin('skvn-marine-pdp-related')` |
| Block **Step slide** có ảnh, mở focal | `FocalPointPicker` (DP-16) | Mở slide không ảnh vs có ảnh |
| **Feature Showcase** mở link popover | `__experimentalLinkControl` | Chỉ reproduce trên block đó |

```js
// Liệt kê plugin đã đăng ký (dùng .map(p => p.name), không chỉ Object.keys)
Object.values(wp.plugins.getPlugins()).map((p) => p.name);
```

## Bước 4 — Acceptance sau deploy fix DP-19/20

- [ ] **VD-01:** Page editor — chọn paragraph → Options (⋮) — **không** #130
- [ ] **VD-02:** Product editor — Document sidebar “Product page” / “Related products” mở được
- [ ] **VD-03:** Tab Marine Blocks — mở/đóng — **không** #130; icon branded khi có `iconUrl`
- [ ] **VD-04:** Step Slider + step có ảnh — Focal point control render
- [ ] **VD-05:** `index.ts.asset.php` HTTP 200 trên production

## Evidence human gửi lại

1. JSON kết quả Bước 1 + 2  
2. Mô tả **một câu** thao tác ngay trước lỗi  
3. Screenshot Console (có stack)  
4. `unregisterPlugin` bisect: plugin nào tắt thì hết lỗi  

## Build local (human chạy WSL)

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Sau build: deploy **index.ts.js**, **index.ts.asset.php**, và `skvn-marine-blocks.php` (merge deps fallback).