# Runbook — Hero fill 3α + PDP hook về plugin (plan 121)

Created: 2026-12-22. Target milestone: **V1 / 1.4.0**.
Plan: `.context/planning/121_VER_1_4_0_PDP_PLUGIN_HOOK_AND_HERO_FILL_3A_EXECUTION_PLAN.md`.
Build/lint human chạy trước khi test:

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Deploy source mới (theme + plugin) sang runtime rồi mới chạy các case dưới.

---

## Phần 1 — Hero fill 3α (WP-B)

Target: một trang có **hero slider** với slide có ảnh nền (case kiểm chính:
vipafood `/home/` nếu onsite; local: trang bất kỳ có hero + ảnh).

### Setup

- Slide hero: Fill = **Transparent (no fill layer)** + có ảnh nền + overlay 0% (hoặc thấp).
- Chuẩn bị thêm một slide hero khác: Fill Transparent + **không** ảnh.

### Case

| ID | Step | Expected | Evidence cần báo lại |
|---|---|---|---|
| HF-01 | Cold cache (Ctrl+Shift+R hoặc DevTools Network Disable cache) reload trang hero có ảnh + Transparent | Không thấy hero trắng + text trước ảnh; nền giữ gradient preset cho tới khi ảnh hiện | Screenshot / quay màn hình cold reload |
| HF-02 | View source / DevTools DOM của slide đó | `<div class="skvn-slide ...">` **không** chứa `skvn-slide--fill-transparent` khi có ảnh | HTML DOM copy |
| HF-03 | Slide Transparent **không** ảnh | Vẫn transparent như cũ (nền trang hiển thị, không gradient) | Screenshot |
| HF-04 | Slide Fill Custom (màu/gradient) | Không đổi — vẫn `skvn-slide--fill-custom` + background inline | Screenshot |
| HF-05 | Step Slider trang có ảnh + fill Transparent | Slide giữ nguyên như trước (không regress) — DOM không có `skvn-step-slide--fill-transparent` khi có ảnh | DOM copy |
| HF-06 | Editor: mở slide hero có ảnh, Fill Transparent | Preview trong editor hiển thị gradient preset dưới ảnh (khớp frontend), không trắng | Screenshot editor |
| HF-07 | Editor: slide hero không ảnh, Fill Transparent | Preview transparent (nền trắng trong canvas) | Screenshot editor |

Fail = xuất hiện hero trắng trước ảnh (HF-01), hoặc class `fill-transparent`
xuất hiện trên slide có ảnh (HF-02/HF-05), hoặc step/editor lệch frontend.

---

## Phần 2 — PDP related hook về plugin (WP-A, Decision B)

Target: trang sản phẩm đơn (PDP) có related products; plugin marine-blocks active;
theme skvn-marine active.

### Setup

- SKVN Marine → Related products (site default): bật **Use SKVN related cards**, chọn cấu hình card.
- Hoặc per-product override panel bật tương tự.

### Case

| ID | Step | Expected | Evidence cần báo lại |
|---|---|---|---|
| PD-01 | Mở PDP, kéo tới section Related | Hiện SKVN related card (không phải card native Woo) — giống hình trước migration | Screenshot |
| PD-02 | DevTools DOM item related | `<li class="skvn-related-shared-card ...">` thay vì markup native Woo | DOM copy |
| PD-03 | Vào trang shop / archive | Không bị swap — item vẫn native Woo (chỉ related loop được đổi) | Screenshot |
| PD-04 | PDP có upsells (nếu có) | Upsells vẫn native | Screenshot |
| PD-05 | Tắt owner (`useCustomRelatedCard` off) trên một product | Related section trở về native Woo | Screenshot |
| PD-06 | Windows path compare guard: đặt Woo ở path bất thường không làm được local — bỏ qua nếu không test được | N/A | — |
| PD-07 | Regression: Product Grid / Carousel blocks trên trang khác | Không đổi, không lỗi console | Console log |
| PD-08 | Nguồn card: block Product Collection copy trong trang (nếu dùng tính năng copy) | Vẫn hoạt động (collection block không đổi trong đợt này) | Screenshot |

Fail = related vẫn native sau khi deploy plugin mới (cho PD-01), hoặc shop/upsells
bị đổi nhầm (PD-03/04), hoặc fatal/php warning trong debug.log.

---

## Evidence checklist gửi lại agent

- Build + lint output (2 lệnh trên) PASS/FAIL.
- Screenshot/DOM cho HF-01–07 và PD-01–05, 07.
- Có lỗi thì gửi `debug.log` đoạn liên quan + URL trang.
