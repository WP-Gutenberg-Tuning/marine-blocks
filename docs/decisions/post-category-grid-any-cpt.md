# Post / CPT Category Grid

Status: ACTIVE
Milestone: V1 / 1.4.1
Lifecycle: active
Notes: Human 2026-12-11. Scope addition trên 1.4.1, bên cạnh SKVN Theme Init Setup UI. Không thay scope Theme Init. Không phải lệnh start. Current giữ 1.4.0. Không bump metadata.

## Quyết định

Block mới liệt kê term của **một** taxonomy hierarchical public đã gắn với **một** post type public: `post` + `category`, hoặc CPT public đã có taxonomy riêng (ví dụ `lesson` + `lesson_category`). `product` không nằm trong picker.

Block chỉ lưu lựa chọn: post type, taxonomy, danh sách term id đã sắp, đích (archive của taxonomy hoặc URL tùy chỉnh), và các toggle hiển thị. Tên, số đếm và mô tả resolve lúc render. Term rỗng vẫn nằm trong lựa chọn và bị ẩn trên frontend. Bản nháp không được đếm. Bài ở term con cộng vào term cha đã chọn. Link của term là archive của taxonomy.

## Không đụng Product Category Grid

Không sửa source, attribute, resolver, REST, thumbnail, hay hide-empty của `marine-blocks/product-category-grid` và `modules/category-grid/` (khóa `product_cat`, đếm catalog/tồn kho Woo, ảnh `thumbnail_id`). Grid sản phẩm đã lưu vẫn hợp lệ.

## Version

Target **1.4.1**. Đây là scope addition. Giữ nguyên **SKVN Theme Init Setup UI** trên 1.4.1. Không start. Current vẫn **1.4.0**. Không bump metadata.

## Ngoài quyết định này

Ghi ngược ảnh và ghi ngược mô tả không thuộc quyết định này. Hai việc đó vẫn mở. Promote ranh giới block mới không cần chốt chúng.

## Evidence

- Nghiên cứu: `docs/ideations/post-category-grid/post-category-grid-any-cpt.md`
- Mô phỏng: `docs/ideations/post-category-grid/example-plugin-a.php` (`lesson` + `lesson_category`). Không dán code vào file này.
