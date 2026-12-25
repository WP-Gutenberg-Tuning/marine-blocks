# INDEX — Marine Blocks và Wave Tuning

Mọi việc làm plugin `marine-blocks` và theme `wave-tuning` chạy cùng nhau chỉ được làm trên nhánh `feature/marine-blocks-wave-tuning`. Không làm việc đó trên `main`.

Đọc file này trước, rồi đọc plan 118, trước khi sửa plugin hoặc `wave-tuning` cho cặp này.

## Nhánh này để làm gì

Slider và hành vi block phải đúng trên cả `skvn-marine` (child GeneratePress) và `wave-tuning` (child Ipsum). Không phải hero mới. Không phải migration identity 1.4.0.

Sửa token chỉ trong theme `wave-tuning`, dù không đổi behavior của `marine-blocks`, vẫn thuộc nhánh này khi mục đích là hai bên chạy cùng nhau.

## Việc nào ở lại `main`

Milestone hiện tại 1.4.0, theme `skvn-marine`, và các sửa không liên quan cặp plugin–theme này.

## Đường dẫn

- Plugin: `wp-content/plugins/marine-blocks/` (tên thư mục là `marine-blocks`, không phải `skvn-marine-blocks`). Index này không đổi tên class `.skvn-*` và không đổi block namespace.
- Theme đang thử: `wp-content/themes/wave-tuning/`
- Theme không được hồi quy: `wp-content/themes/skvn-marine/`
- Plan: `.context/planning/118_VER_1_4_1_HERO_SLIDER_FSE_FIX_PLAN.md`. Phản biện 2026-12-10 trong plan đó: overlay giữ `#073b5a` trên cả hai theme; giữ rule rộng GeneratePress `.entry-content` và thêm rule alignfull cho FSE; đo `header.wp-block-template-part`, rồi `#masthead`, rồi `.site-header`; không ghi `0px` khi bỏ sót header đang hiện; owner render hero là alignfull; không migration nội dung.
- Research (nền, đã bị phản biện): `docs/ideations/hero-slider-fse-research.md`
- Quyết định Wave Tuning đã chốt (760/1280, Inter + Besley, palette `wave-tuning-*`, ba variation, gradient copy từ `skvn-marine`): `.context/planning/WAVETUNING-001-plan.md` và `.context/planning/WAVETUNING-001-answers-2026-12-09.md`

## Version

`AGENTS.md` vẫn ghi 1.4.1 là Setup UI. Milestone hiện tại là 1.4.0. Không sửa `AGENTS.md` hay `MILESTONES`. Plan sửa slider nhắm 1.4.1 mà không chuyển milestone hiện tại.

## Lệnh bắt đầu

Human đang ở WSL. Dùng bash. Không bọc `wsl -d`.

```bash
cd /mnt/d/Github/skvn-marine && git checkout feature/marine-blocks-wave-tuning
```
