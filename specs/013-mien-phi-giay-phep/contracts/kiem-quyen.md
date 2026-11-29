# Hợp đồng RPC

## `bizon_kiem_quyen(p_ma text) → jsonb` (anon, authenticated)

Trả về:

```json
{ "hop_le": true, "games": ["bat-nghiep", "hcth"], "het_han": "2027-07-31", "ngay_bat_khoa": "2027-01-04", "ly_do": null }
```

| Trường hợp | `hop_le` | `ly_do` |
|---|---|---|
| Mã có giấy phép còn hạn | true | null |
| Mã có giấy phép đã hết hạn | false | `het_han` |
| Mã không tồn tại hoặc sai định dạng | false | `khong_co` |
| Gọi quá ngưỡng | false | `qua_nhieu_lan` |
| `DEMO-2026` | true, mọi game, `het_han` null | null |

Không trả về `don_vi`, `email`, `ten_mien`, số lớp. Có `SECURITY DEFINER`, `set search_path = public`.

## `bizon_claim_class(p_class_code text) → boolean` (authenticated, thay bản cũ)

Như cũ, thêm: nếu không phải quản trị thì cần một giấy phép còn hạn khớp email hoặc tên miền của `auth.uid()`, và chưa quá `so_lop_toi_da`. Không có thì báo: «Trường hoặc tài khoản của thầy cô chưa có giấy phép BizOn. Xin mã dùng thử tại bizonland.com/lien-he.html.»

## `bizon_admin_giay_phep_*` (authenticated, chỉ quản trị)

- `bizon_admin_giay_phep_ds() → setof bizon_giay_phep`
- `bizon_admin_giay_phep_luu(p jsonb) → uuid` (tạo hoặc sửa; `dung_thu` tự đặt hạn tối đa 6 tháng)
- `bizon_admin_giay_phep_gan_lop(p_class_code text, p_giay_phep uuid) → void`

Mỗi hàm kiểm `bizon_is_admin()` trước.
