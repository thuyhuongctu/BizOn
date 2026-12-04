# Triển khai bizonland.com từ kho công khai BizOn-site

Ngày: 30/11/2026. Đặc tả 013, câu chuyện 5, **cách 2** (Hương chọn): kho `BizOn` để riêng tư mà không cần GitHub Pro.

## Cách chạy

- Kho `thuyhuongctu/BizOn` (riêng tư) giữ toàn bộ mã, lịch sử, tài liệu, đặc tả, migration, test.
- Mỗi lần gộp vào `main`, workflow «Deploy lên GitHub Pages» lọc ra đúng các tệp của trang (như trước), rồi
  `scripts/release/day-sang-kho-cong-khai.sh` đẩy chúng thành một commit mới lên `main` của kho công khai
  `thuyhuongctu/BizOn-site`. Kho đó bật GitHub Pages với tên miền bizonland.com.
- Kho công khai chỉ chứa các tệp trình duyệt vốn tải về được khi mở trang, nên không lộ thêm gì so với trước.
- Chưa có secret `SITE_DEPLOY_TOKEN` thì workflow deploy Pages ngay trên kho `BizOn` như cũ. Nhờ vậy gộp PR này trước
  không làm trang ngừng chạy.

## Việc Hương làm (một lần, theo đúng thứ tự)

1. **Tạo kho công khai, để trống** `thuyhuongctu/BizOn-site` (không thêm README).
2. **Tạo token:** GitHub → Settings → Developer settings → Personal access tokens → *Fine-grained tokens* → *Generate new token*.
   - Resource owner: thuyhuongctu; Repository access: *Only select repositories* → `BizOn-site`.
   - Permissions → Repository permissions → **Contents: Read and write**. Không cấp quyền nào khác.
   - Expiration: tối đa cho phép (ghi lịch nhắc gia hạn trước ngày hết hạn).
   - Không dán token vào trò chuyện, commit hay PR.
3. **Lưu token thành secret:** kho `BizOn` → Settings → Secrets and variables → Actions → *New repository secret*,
   tên `SITE_DEPLOY_TOKEN`, giá trị là token vừa tạo.
4. **Chạy deploy một lần:** kho `BizOn` → Actions → «Deploy lên GitHub Pages» → *Run workflow*. Khi xong, kho `BizOn-site`
   có các tệp của trang (khoảng 3.000 tệp, gần 1 GB, có tệp `CNAME` và `.nojekyll`).
5. **Chuyển tên miền:**
   - kho `BizOn` → Settings → Pages → xóa *Custom domain* `bizonland.com` (một tên miền chỉ gắn được một kho);
   - kho `BizOn-site` → Settings → Pages → Source: *Deploy from a branch*, nhánh `main`, thư mục `/ (root)` → Save;
     Custom domain: `bizonland.com` → Save; bật *Enforce HTTPS* khi GitHub cho bấm (có thể chờ đến khoảng một giờ).
   - Không cần đổi DNS: bản ghi của bizonland.com vẫn trỏ về GitHub Pages.
6. **Kiểm:** mở bizonland.com, một game 3D, `https://bizonland.com/.well-known/assetlinks.json` (bản app Android cần tệp này).
   Báo em để em kiểm thêm bằng trình duyệt tự động.
7. **Đổi kho `BizOn` sang Private:** Settings → Danger Zone → Change visibility → Private.

Trong lúc chuyển tên miền (bước 5), trang có thể không vào được vài phút. Nên làm ngoài giờ học.

## Khi GitHub Actions bị chặn (từ 04/12/2026)

Actions của kho riêng tư `BizOn` bị chặn vì thanh toán, nên workflow deploy không chạy. Triển khai bằng tay, miễn phí:

```bash
bash scripts/release/trien-khai-tay.sh --thu   # dựng gói từ origin/main, in kích thước, không đẩy
bash scripts/release/trien-khai-tay.sh         # dựng và đẩy sang BizOn-site; GitHub Pages dựng trong vài phút
```

Script làm đúng các bước của job «build» trong `deploy-pages.yml` (tạo `sw-manifest.json`, bỏ tệp trong
`scripts/release/khong-deploy.txt`, chỉ giữ tệp của trang) trên bản sạch của `origin/main`, rồi gọi
`day-sang-kho-cong-khai.sh`. Máy chạy cần quyền đẩy lên kho `BizOn-site`.

## Giới hạn

- GitHub Pages giới hạn trang 1 GB; bản trang hiện gần 1 GB. Video mới nên đưa vào `scripts/release/khong-deploy.txt`
  hoặc nén trước.
- Kho riêng tư trên tài khoản miễn phí có khoảng 2.000 phút GitHub Actions mỗi tháng (xem `docs/BRANCH-POLICY.md` mục A5).
- Token hết hạn thì deploy báo lỗi ở bước «Đẩy sang kho công khai BizOn-site»; tạo token mới và thay secret.
