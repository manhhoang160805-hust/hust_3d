# Bách khoa Hà Nội trong không gian 3D

Từ sân C1, bước lên bậc đá, đi xuyên sảnh rồi ra vườn hoa. Có thể dừng ở từng điểm, đi bộ dưới tán cây hoặc nhìn toàn khu giảng đường C và D từ trên cao.

![Quảng trường C1 trong cảnh 3D](preview.jpg)

**[Tải dự án dạng ZIP](https://github.com/manhhoang160805-hust/hust_3d/archive/refs/heads/main.zip)**, giải nén rồi mở `index.html` bằng Chrome hoặc Edge có WebGL 2. Cũng có thể vào [index.html](index.html), chọn **Download raw file** trên GitHub và mở riêng tệp đó. Mã, Three.js, chất liệu và bản đồ đều nằm trong tệp. Ứng dụng chạy ngoại tuyến. Lần mở đầu tiên có thể mất vài giây để dựng hình và biên dịch shader.

Chọn **Tham quan** ngay khi mở để đi qua sảnh. Muốn xem nắng xiên từ trong trường, nhấn **4**, chọn **Đi bộ**, mở đồng hồ, bật **Mô phỏng góc nắng tháng 6** và kéo đến khoảng 17 giờ 45. Nhấn **H** để ẩn các nút.

| [Sảnh C1](gallery/di-bo.jpg) | [Nhìn ra cổng Parabol](gallery/nguoc-nang.jpg) |
| --- | --- |
| ![Nền đá sảnh C1 phản chiếu hàng cột](gallery/di-bo.jpg) | ![Hàng cây nhìn từ trong trường](gallery/nguoc-nang.jpg) |
| [Thư viện Tạ Quang Bửu](gallery/thu-vien.jpg) | [Hồ Tiền](gallery/ho-tien.jpg) |
| ![Mặt đứng và đồng hồ thư viện](gallery/thu-vien.jpg) | ![Bóng nhà trên mặt hồ](gallery/ho-tien.jpg) |

[Toàn cảnh](gallery/toan-canh.jpg) · [Cổng Parabol](gallery/parabol.jpg) · [Vườn hoa](gallery/vuon-hoa.jpg) · [C7](gallery/c7.jpg) · [C1 về đêm](gallery/ban-dem.jpg) · [Thư viện buổi tối](gallery/thu-vien-toi.jpg)

## Tham quan

| Điều khiển | Tác dụng |
| --- | --- |
| Kéo chuột trái, cuộn, kéo chuột phải | Xoay quanh điểm nhìn, thu phóng, di chuyển ngang |
| Phím 1–7 hoặc nút Địa điểm | C1, Thư viện Tạ Quang Bửu, Hồ Tiền, cổng Parabol, vườn hoa, C7, toàn cảnh |
| Tham quan | Từ điểm số 1, đi xuyên nhà C1 rồi lần lượt tới sáu điểm còn lại. Nhấn Dừng lại để tự điều khiển |
| Đi bộ | Bắt đầu ở lối đi gần điểm đã chọn. Kéo để nhìn quanh, dùng WASD, phím mũi tên hoặc cụm nút trên màn hình để đi. Giữ Shift để đi nhanh. Nhấn Esc để thoát |
| C | Vào sảnh C1 ở tầm mắt người đi bộ. Dùng W để đi về phía vườn hoa |
| Đồng hồ | Đặt giờ bất kỳ, chuyển nhanh giữa sáng, trưa, chiều và tối hoặc tua liên tục. Chọn Giờ Hà Nội để đồng bộ lại |
| M · R · F · H | Bản đồ · Đặt lại góc nhìn · Toàn màn hình · Ẩn hoặc hiện giao diện |

## Mức độ tái hiện

Mô hình tập trung vào khu giảng đường C và D ở cơ sở Hà Nội, từ cổng Parabol và quảng trường C1 đến thư viện và Hồ Tiền. Các khu dân cư, khối nhà ngoài rìa và đường phố xung quanh chỉ là bối cảnh minh họa. Ký túc xá, sân vận động và nội thất các phòng chưa được dựng chi tiết.

- Mặt bằng dùng tọa độ từ OpenStreetMap. C1, C2, C7, C9, thư viện, cổng và đài phun nước có mô hình riêng. 38 khối phụ được dựng theo đường bao trên bản đồ và số tầng khi có dữ liệu. Cổng Parabol được đặt lùi khoảng 20 m theo [thông báo của trường](https://hust.edu.vn/vi/news/hoat-dong-chung/cong-parabol-chinh-thuc-duoc-di-doi-vao-vi-tri-moi-tiep-noi-gia-tri-bieu-tuong-bach-khoa-ha-noi-656134.html). Tỷ lệ mặt đứng, vị trí cây, vật liệu và một số đường đi được ước lượng theo ảnh. Không dùng mô hình cho đo đạc hoặc dẫn đường.
- Giờ mặc định lấy từ đồng hồ thiết bị theo UTC+7. Hướng nắng được tính gần đúng theo ngày trong năm và vị trí Hà Nội. Bóng đổ, đèn, cửa sổ, đồng hồ thư viện, cờ, cây, gợn sóng, đài phun nước và mật độ người thay đổi theo thời gian.
- Sinh viên và người đi đường là nhân vật 3D có chuyển động khớp. Hoạt động, giao thông và bầu trời được mô phỏng cục bộ. Chương trình không sử dụng camera trường, dữ liệu thời tiết trực tiếp hoặc vị trí cá nhân.
- Chế độ đi bộ chặn các khối nhà chính, hồ và đài phun nước theo mặt bằng đơn giản. Một số vật thể nhỏ và người đi đường có thể đi xuyên qua nhau. Nhấn R nếu camera tự do bị vướng tán cây hoặc tường.

## Chỉnh sửa và đóng gói lại

Cần Node.js để **sửa và đóng gói**. Bản index.html có sẵn chạy trực tiếp. Từ thư mục có tệp `package.json` chạy `npm install` rồi `npm run build`, hoặc `pnpm install` rồi `pnpm run build`. Nếu đã có esbuild, có thể đặt biến môi trường `ESBUILD_BINARY` trỏ tới tệp thực thi, sau đó chạy `node build.mjs`.

Chạy `node --test tests/campus.test.mjs` để kiểm tra tọa độ, độ liên tục của cầu thang C1 và nội dung đã nhúng vào HTML.

| Tệp | Nội dung |
| --- | --- |
| `src/world.js` | Các góc máy, tuyến đi bộ, nhóm sinh viên và vòng cập nhật cảnh |
| `src/map-data.js` | Mặt bằng, đường nội bộ, hồ, mảng cỏ. Mỗi đơn vị là một mét, X hướng đông, Z hướng nam, Y hướng lên |
| `src/c1.js`, `library.js`, `landmarks.js`, `district.js` | Công trình chính, khối phụ và thành phố xung quanh |
| `src/ground.js`, `plaza.js`, `courtyard.js`, `canopy.js`, `trees.js`, `sky.js`, `water.js` | Sân, cảnh quan, ánh sáng và mặt nước |
| `src/lens.js`, `reflections.js` | Xử lý ánh sáng, bóng tiếp xúc, phản chiếu ở sảnh C1 và đài phun nước |
| `src/levels.js` | Cao độ cầu thang và nền sảnh dùng chung cho người đi bộ và camera |
| `src/people.js`, `mobility.js` | Nhân vật, dáng đi, trang phục, xe máy và ô tô |
| `src/app.js`, `ui.js`, `shell.html`, `style.css` | Camera, bản đồ, đồng hồ và giao diện |
| `src/kit.js`, `vendor/`, `assets/` | Hình học dùng chung, Three.js r180, ảnh thu nhỏ và vật liệu từ Poly Haven |

Xem [ghi chú nghiên cứu và tư liệu](NGHIEN_CUU.md) để đối chiếu nguồn gốc từng phần. Dữ liệu bản đồ © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), giấy phép [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Vật liệu ảnh từ [Poly Haven](https://polyhaven.com/license) theo CC0. Three.js theo [giấy phép MIT](vendor/LICENSE).
