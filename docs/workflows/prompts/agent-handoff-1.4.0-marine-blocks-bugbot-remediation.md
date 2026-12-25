# Handoff — Implement Bugbot remediation (BB-01–BB-05B)

**Created:** 2026-12-03  
**Routing:** `CODE_NOW` — implement theo plan, không hỏi lại phương án BB-05 (human đã chọn **B**).

Copy khối `text` dưới cho agent implement.

```text
Bạn làm việc trong D:\Github\skvn-marine, nhánh feature/1.4.0-marine-blocks-migration.

## Mục tiêu

Sửa năm finding Bugbot ghi trong docs/testing/marine-blocks-migration-css-namespace-audit-2026-12-03.md theo execution plan đầy đủ:

.context/planning/114_VER_1_4_0_MARINE_BLOCKS_BUGBOT_REMEDIATION_EXECUTION_PLAN.md

Đọc plan trước khi sửa file. BB-05 = phương án B (mở rộng rename tool sang widget_block + refactor DRY CLI/admin).

## Đọc bắt buộc (không đọc hết CONVENTION)

1. AGENTS.md — Marine Blocks, không sửa generatepress, product English UI cho admin tool strings mới.
2. Plan 114 (toàn bộ).
3. Mẫu CSS: wp-content/plugins/marine-blocks/assets/css/responsive-spacer.css
4. compat/rename-blocks.php, rename-blocks-command.php, rename-blocks-admin.php (hiện trạng).
5. docs/standards/css-layout-safety-contract.md — chỉ nếu sửa alignfull (P1).

## Việc phải làm (theo thứ tự plan §6)

P2: BB-03 pattern trust-strip slug; BB-04 preload has_block OR legacy name.

P1: BB-01 dual namespace CSS trong src/**/*.css liên quan + card-chrome + theme style.css card grid. Không chỉ sửa build/.

P3: BB-05B — tách helper trong rename-blocks.php; marine_blocks_run_rename_migration(); rename widget_block option content qua parse_blocks/serialize_blocks; CLI + admin dùng chung; mở rộng báo cáo widgets.

Tests: tools/tests/marine-blocks-rename-content.test.php (mới) + giữ marine-blocks-rename-tree.test.php pass.

Docs: cập nhật bảng trạng thái trong docs/testing/marine-blocks-migration-css-namespace-audit-2026-12-03.md.

## File cấm

wp-content/themes/generatepress/**
Global replace skvn trong DB
Đổi slug pattern trust-strip sang marine-blocks/*

## Không làm

Bump version, chạy npm build (output lệnh cho human), wp marine-blocks rename-blocks --execute trên DB human, commit trừ khi human lệnh commit.

## Tham khảo bên ngoài (ghi trong PR/commit body nếu dùng)

- WordPress block wrapper class: developer.wordpress.org block registration block name
- Widget block option shape: developer.wordpress.org block-based widgets + core class-wp-widget-block.php trên WP runtime local
- has_block(): developer.wordpress.org/reference/functions/has_block/
- GeneratePress alignfull: chỉ đọc behavior, không sửa parent theme

## Acceptance (tự kiểm trước khi báo reviewer)

Plan 114 mục 3.4, 4, 5.8 và 8 (R1–R9). Chạy:

php tools/tests/marine-blocks-rename-tree.test.php
php tools/tests/marine-blocks-rename-content.test.php
php -l trên mọi file PHP đã sửa

## Output cho reviewer

1. Danh sách file đã đổi
2. Kết quả 2 test + php -l
3. Grep ngắn: không còn alignfull rule chỉ legacy (hoặc giải thích ngoại lệ)
4. Text dry-run giả định (widgets + posts) nếu không có DB widget thật
```

## Reviewer (agent khác / cùng thread sau)

Đọc plan 114 **mục 8** và diff implementer. Không fix thay implementer trừ human lệnh. Fail gate → trả danh sách R# fail kèm file:line.