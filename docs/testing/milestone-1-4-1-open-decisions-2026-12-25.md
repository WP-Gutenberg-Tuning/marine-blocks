# Milestone 1.4.1 — Danh sách việc cần chốt sau transition 2026-12-25

> Doc này gom các mục đang treo sau khi human chuyển current **1.4.0 → 1.4.1** (lệnh "tiến hành đưa milestone lên 1.4.1").
> 1.4.0 đã đóng **DONE_WITH_CARRY_OVER**: MB-01–MB-09 PASS theo human 2026-12-22; snapshot đầy đủ ở `MILESTONES_HISTORY.md` §1.4.0; carry register ở `MILESTONES.md` §1.4.1.
> Đọc xong chỉ cần trả lời từng mục bằng lựa chọn; agent cập nhật MILESTONES/plan theo câu trả lời, không tự PASS và không tự start.

---

## 1. Plan 116 — Cỡ chữ responsive + preview editor (RTY-* / EDV-*)

**Trạng thái:** Chưa làm, chưa code. Công thức co chữ và hình preview **chưa chọn** — nghiên cứu nằm ở `docs/ideations/plugin-responsive-type-and-editor-preview.md` (file máy local, gitignore).

**Cần chốt 2 việc lớn:**

1. **Đích milestone:** giữ trong **1.4.1** hay defer sang **1.4.x stockpile**? (Hiện tại entry 1.4.0 đã move vào carry register 1.4.1 với ghi chú "human chưa chốt đích".)
2. **Promote** (chỉ sau khi chọn đích, theo mục 6 plan 116):

| Câu mở | Lựa chọn đang cân nhắc | Ghi chú |
|---|---|---|
| Công thức co chữ | fluid `clamp()` thang trang / giữ rem tĩnh + breakpoint / hybrid | A2 mobile-first đã là ràng buộc, chưa phải quyết định sản phẩm |
| Owner thang chữ trang | theme (theme.json + Customizer `skvn_typography`) / plugin | Tension OPEN 2026-06-12 nói typography base thuộc theme — cần xác nhận không đổi owner |
| Preview điện thoại | view điện thoại (canvas resize) / ba nút bật nhanh preview | Liên quan chiều rộng canvas thực tế — chưa đo (plan 055) |
| Bậc chữ gõ tay (`customFontSize`, plan 105) | gộp vào thang này hay để riêng 1.4.x | Đang để riêng |

**Cách promote:** thêm dòng vào bảng §5 plan 116 + điền cột "Hành vi mong đợi" của ID tương ứng trong cùng lượt. Promote xong vẫn chờ lệnh implement.

**Mặc định nếu không chốt:** không viết CSS/JS cho hạng mục này; giữ carry nguyên trạng.

---

## 2. Build + onsite evidence cho carry Card Grid (S1 / AC / FX)

**Trạng thái:** cả ba lượt đã có source, đã commit; acceptance **Chưa làm** — thiếu build/lint + deploy + onsite.

| Nhóm | Plan | Acceptance | Runbook | Việc cần làm |
|---|---|---|---|---|
| Stage 1 Surface + Hover | 122 | S1-UI-01–06, S1-UX-01/02, S1-TECH-01–04 | `docs/testing/card-grid-stage-1.md` | Build + deploy + onsite theo runbook |
| Align contract (Wide/Full) | 124 | AC-UI-01–04, AC-UX-01–03, AC-TECH-01–06 | `docs/testing/card-grid-align-contract-1.4.0.md` | Build + deploy + onsite (gồm home proof-strip comparison, mobile/tablet, legacy fixture) |
| Editor UI E1 + E5 fix | 126 | FX-E1-01–03, FX-E5-01–04, FX-REG-01 | `docs/testing/card-grid-editor-ui-fix-1.4.0.md` | Build + deploy + onsite (canvas 4 cột, hover computed style, reduced-motion, surface light) |

**Lệnh build/lint (chạy mỗi lượt làm plugin):**

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

**Quy ước:** PASS do human xác nhận là bằng chứng hợp lệ (đã chốt trong session 1.4.0) — bạn có thể đọc runbook rồi trả lời "pass/fail + ghi chú" thay vì cung cấp tool evidence.

**Thứ tự khuyến nghị:** Stage 1 + align + E1/E5 là một đợt deploy plugin duy nhất (đã build sẵn trước khi bump 1.4.1). Stage 2 (mục 3) không start trước khi Stage 1 ổn theo proposal (plan 123 mục 10 bước 1: "Chốt Stage 1 verification ổn").

---

## 3. Thứ tự + lệnh start các scope đã gán 1.4.1

**Trạng thái:** cả ba scope PENDING, chưa start; mỗi cái cần lệnh human riêng (không auto-start).

| # | Scope | Nguồn | Chi tiết cần chốt trước khi start |
|---|---|---|---|
| a | SKVN Theme Init Setup UI | MILESTONES §1.4.1 (entry gốc) | Chọn setup cards cụ thể; capability admin; hành vi nút "Nạp setup"; idempotency. Cần discussion riêng trước code. |
| b | Post/CPT Category Grid | Decision `docs/decisions/post-category-grid-any-cpt.md`; bổ sung 2026-12-11 | Block mới cho `post` + CPT public có taxonomy hierarchical; không sửa Product Category Grid. Cần execution plan + lệnh start. |
| c | Card Grid Stage 2 Editorial + Proof Strip | Plan 123 | Điều kiện: Stage 1 verification ổn (mục 2). Chưa start. |

**Cần chốt:** thứ tự a/b/c, và cái nào bắt đầu đầu tiên. Không cần chốt cả ba cùng lúc — chỉ cần "bắt đầu cái X".

---

## 4. Migration cleanup — R4 + rename tool trên site (plan 112)

**Trạng thái:** đã có quyết định chốt 2026-12-25: `compat/rename-blocks*` **giữ đến 1.5.0** rồi xóa (đã nhắc tại `MILESTONES.md` §1.5.0). R4 CSS class **chưa mở**.

**Việc còn treo (không chặn PASS, chờ human):**

1. R4 (CSS class rename) — chưa mở plan/thực thi.
2. Chạy rename tool trên site thật — evidence Execute + dry-run lần 2 = 0 chưa có.
3. Xóa `compat/rename-blocks*` + file tạm — **địch 1.5.0**.

**Cần chốt:** có mở R4 + chạy rename tool trong 1.4.1 hay để nguyên đến 1.5.0 như đã chốt với `compat/`.

---

## 5. Plan 121 — 2B LCP (optional, mục chờ)

**Trạng thái:** PDP hook (B) + Hero fill 3α + 4D **PASS theo human 2026-12-25** — chỉ còn mục optional.

**Chi tiết:** `fetchpriority="high"` cho ảnh slide đầu hiển thị (`modules/slider-render/slider-render.php`). Human chưa chốt open question 3 trong plan 121; code chỉ khi human gõ thêm lệnh.

**Cần chốt:** làm 2B trong 1.4.x (khi nào) hay bỏ hẳn.

**Lưu ý regression đã ghi:** content slide đã lưu `transparent` + có ảnh sẽ hiện gradient dưới ảnh sau deploy — QA hero pages (vipafood `/home/` là case kiểm chính).

---

## 6. Tension hero fill 2026-11-25 — vẫn RESOLVED_ACTIVE

**Trạng thái:** tension (transparent + có ảnh) đã RESOLVED theo 3α + 4D; milestone ghi **1.4.x**, nên vẫn nằm `TENSIONS_ACTIVE.md` (không archive vì chưa sang milestone mới hơn của đích 1.4.x).

**Phần còn mở của tension:** chỉ 2B LCP (mục 5). Không có hành động khác; giữ nguyên cho đến khi 2B chốt hoặc human yêu cầu archive.

---

## 7. Housekeeping ngay sau transition (không cần chốt — cần chạy)

Metadata đã bump **1.4.1** (theme `style.css`, plugin header, `package.json`, 16 `src/*/block.json` + build). Vì `block.json` đổi, cần rebuild assets để working build hiển thị đúng version:

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Đây là **milestone development build**, không phải release approval; không zip/deploy trừ khi human yêu cầu.

---

## Tóm tắt — chỉ cần trả lời các mục này

| Mục | Câu hỏi | Lựa chọn |
|---|---|---|
| 1 | Plan 116 để 1.4.1 hay defer 1.4.x? | giữ 1.4.1 / defer 1.4.x |
| 2 | Xác nhận S1/AC/FX theo 3 runbook sau build+deploy | pass / fail + ghi chú từng runbook |
| 3 | Scope 1.4.1 start cái nào trước? | a / b / c |
| 4 | R4 + rename tool chạy trong 1.4.1 hay để 1.5.0? | 1.4.1 / 1.5.0 |
| 5 | 2B LCP làm hay bỏ? | làm / bỏ |
