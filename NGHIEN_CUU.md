# Từ kho Astra đến mô hình Bách khoa Hà Nội

## Kho GitHub cung cấp gì?

Khảo sát [flowith-ai/awesome-gpt-6.3-astra tại 1dd424d](https://github.com/flowith-ai/awesome-gpt-6.3-astra/tree/1dd424d66cb6e52defe51ad000e5717389ca0492) bằng README, INSIGHTS, chỉ mục llms.txt, hai ghi chú kỹ thuật và dữ liệu trong `data/cases.jsonl`. Bản tải về có 2.896 mục, trong đó 191 mục gắn thẻ Three.js. Kho tổng hợp bài đăng, liên kết, ghi chú và một số hướng dẫn. Hai mục về tái hiện trường đại học bên dưới chỉ có ghi chú của tác giả. Không có mô hình HUST có sẵn trong các mục đó.

| Trường hợp đã đọc | Ý nghĩa với dự án |
| --- | --- |
| [Mô phỏng Stanford của @Michaelzsguo](https://x.com/Michaelzsguo/status/2131515256811778138) | Chọn khuôn viên làm một không gian có thể di chuyển liên tục giữa nhiều địa điểm. |
| [Khuôn viên Hachiōji của @piano_lullaby](https://x.com/piano_lullaby/status/2132061893867278398) | Tác giả mô tả việc dựng một khuôn viên bằng Three.js rồi làm lại với C++ và Metal. Dự án này dùng Three.js để chạy được trên trình duyệt Windows. |
| [Dự án dùng OpenStreetMap của @abhagsain](https://x.com/abhagsain/status/2131659049246581024) | Lấy mặt bằng, đường và bờ hồ từ dữ liệu địa lý rồi thêm hình học chi tiết cho từng công trình. |
| [Thành phố Three.js của @zavrenn](https://x.com/zavrenn/status/2131843124456521898) | Mô hình hóa các thành phần lặp như cửa, mái, ghế và cây. Kiểm tra lại bằng ảnh chụp từng góc máy. |
| [Afterlight của @Dimillian](https://x.com/Dimillian/status/2131676819099361417) · [Ghi chú của Flowith](https://github.com/flowith-ai/awesome-gpt-6.3-astra/blob/1dd424d66cb6e52defe51ad000e5717389ca0492/skills/gpt-6-3-astra-cases/recipes/dimillian-361417.md) | Tham khảo việc xử lý ánh sáng theo cảnh. Bản HUST sử dụng ánh sáng bán cầu, đèn định hướng, bản đồ bóng đổ và phản chiếu phẳng ở hồ. |
| [Garden House của @adrianabelarde](https://x.com/adrianabelarde/status/2131606865507414464) · [Ghi chú của Flowith](https://github.com/flowith-ai/awesome-gpt-6.3-astra/blob/1dd424d66cb6e52defe51ad000e5717389ca0492/skills/gpt-6-3-astra-cases/recipes/adrianabelarde-414464.md) | Phối hợp sơ đồ, góc nhìn đi bộ, góc từ trên cao và cảnh chiều tối trong cùng một trang. |

Toàn bộ cảnh được viết riêng cho dự án. Không sử dụng video, hình bìa hoặc đoạn mã của các tác giả trên. Ghi chú trong kho diễn giải bài đăng của tác giả, có giới hạn về chi tiết kỹ thuật và khả năng kiểm chứng.

## Tham khảo chuyển động và ánh sáng

Đã xem [video của norio](https://x.com/norio/status/2131707015533871262) và [bản Tokyo Platform chạy trên trình duyệt](https://norio.github.io/tokyo-platform/). Các yếu tố được dùng để đối chiếu gồm chiều cao máy quay khi đi bộ, bóng nắng qua tán cây, độ sâu của khung cửa và chi tiết bề mặt khi nhìn gần. Tuyến từ sân C1 xuyên qua sảnh bám cao độ từng vế thang. Hình ảnh trong dự án đều được dựng bằng mã của cảnh HUST hoặc lấy từ bộ vật liệu CC0 ghi bên dưới. Không đưa video hay tài nguyên từ Tokyo Platform vào bản chạy.

## Đối chiếu khuôn viên

- [Sơ đồ khuôn viên do HUST lưu trữ](https://hust.edu.vn/uploads/sys/quality-assurance/2019/05/be-08-05-04.389355.20928.pdf) cho biết tương quan giữa các khu C, D, đường Đại Cồ Việt và đường Giải Phóng. Sơ đồ cũ có thể khác hiện trạng.
- [Bài giới thiệu biểu tượng Bách khoa](https://www.hust.edu.vn/vi/news/tin-tuc-su-kien/chao-mung-ky-niem-70-nam-thanh-lap-dai-hoc-bach-khoa-ha-noi-70-nam-qua-cac-bieu-tuong-vuot-thoi-gian-655996.html) và [bộ ảnh của thư viện](https://library.hust.edu.vn/vi/node/826) là cơ sở dựng chín nhịp mái C1, cổng Parabol, đồng hồ thư viện, hồ và cầu thang đỏ C9.
- Mặt đứng C1 tham khảo [ảnh chính diện từ HUST](https://fpt.hust.edu.vn/uploads/fpt/about/hust-c1-b.jpg) và [ảnh công trình trên Cổng thông tin Chính phủ](https://xdcs.cdnchinhphu.vn/446259493575335936/2022/12/5/bkhn-c1-16702142784341515744966.jpg). Huy hiệu trong cảnh được vẽ lại gần đúng.
- Đối chiếu vị trí hồ, các hàng cau, bậc thềm và công trình bao quanh với [ảnh từ trên cao trên CafeF](https://cafefcdn.com/203337114487263232/2023/12/11/3a-dai-hoc-nho-nhat-viet-nam-nhung-sinh-vien-phai-dung-google-map-de-tim-giang-duong-1702273863284634723768.jpg), [ảnh mặt tiền thư viện](https://dbnd.1cdn.vn/2025/06/06/thu_vien_ta_quang_buu_.jpg) và [ảnh C7 của VOV2](https://vov2.vov.vn/sites/default/files/styles/large/public/2023-06/toa_nha.jpg). Mặt đứng C2 và nhiều dãy nhà phụ là ước dựng. Hình ảnh trên các trang này được dùng để tham khảo, không nhúng vào tệp chạy.

- [Thông báo của Đại học Bách khoa Hà Nội về việc dịch chuyển cổng Parabol](https://hust.edu.vn/vi/news/hoat-dong-chung/cong-parabol-chinh-thuc-duoc-di-doi-vao-vi-tri-moi-tiep-noi-gia-tri-bieu-tuong-bach-khoa-ha-noi-656134.html) là căn cứ để lùi trục cổng khoảng 20 m vào trong. Hình dáng vòm, đèn tròn và hai mái bên dựa trên [ảnh phía trước](https://cdn.24h.com.vn/upload/2-2026/images/2026-05-20/1779240180-675858b6fb-n-3754-7-5166-29-width720height540.jpg) và [ảnh nhìn từ sân trường](https://sohanews.sohacdn.com/160588918557773824/2022/11/21/3phuong-bach-khoa-16690007076921967945908.jpg). Sân, chốt bảo vệ và rào tại vị trí mới được ước dựng. Các tuyến đường bao quanh vẫn dùng mặt bằng cũ.

## Dữ liệu và cách dựng

1. Đọc các đường khép kín và tuyến đường trong [vùng OpenStreetMap quanh trường](https://www.openstreetmap.org/#map=17/21.005/105.843). Vùng dữ liệu thô có kinh độ từ 105,8394 đến 105,8496 và vĩ độ từ 21,0010 đến 21,0090.
2. Quy đổi gần đúng sang mét quanh điểm 21,005° Bắc và 105,843° Đông. Dùng `x = (lon - 105.843) * 103971`, `z = (21.005 - lat) * 110726`. Tệp [map-data.js](src/map-data.js) giữ tập đã lọc gồm 43 mặt bằng, 58 mảng cỏ hoặc cây, 61 đường dịch vụ, 105 đường đi bộ và đường bao Hồ Tiền. Dữ liệu dẫn xuất © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) theo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
3. Dùng kích thước đã ước lượng để xây mô hình riêng của các khối nổi bật. Với 38 dãy phụ, dựng tường và mái theo đa giác nền, rồi thêm ô cửa ở những cạnh lộ ra ngoài. Chi tiết mặt đứng, nhà dân bên đường và đường chân trời được tạo bằng thuật toán. Gom các bộ phận giống nhau thành cụm dùng chung hình học để giảm số lượt vẽ.
4. Tách thời gian chiếu sáng khỏi chuyển động. Tua giờ thay đổi góc nắng, ánh đèn, kim đồng hồ, mật độ sinh viên và xe. Nhân vật vẫn đi với tốc độ bình thường. Các tuyến trong `world.js` được đặt thủ công, nhân vật đi theo đường gấp khúc, đổi hướng và né nhau ở khoảng cách gần.
5. Cảnh được đóng thành một tệp HTML với [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) theo [giấy phép MIT](vendor/LICENSE). Ảnh trong `gallery/`, ảnh `assets/0.jpg` đến `assets/6.jpg` và `preview.jpg` được chụp từ ứng dụng. Các tệp trong `assets/materials/` là vật liệu bề mặt.

## Vật liệu bề mặt

Bản chạy dùng ảnh màu và một số bản đồ pháp tuyến đã nén từ [Poly Haven theo CC0](https://polyhaven.com/license). Các bề mặt được phối màu, lặp theo đơn vị mét và kết hợp với họa tiết vẽ bằng Canvas.

| Vật liệu | Tác giả |
| --- | --- |
| [Concrete Pavement](https://polyhaven.com/a/concrete_pavement), [Leafy Grass](https://polyhaven.com/a/leafy_grass), [Chinese Hackberry Bark](https://polyhaven.com/a/chinese_hackberry_bark) | Charlotte Baglioni |
| [Square Concrete Pavers](https://polyhaven.com/a/square_concrete_pavers) | Amal Kumar |
| [Asphalt 03](https://polyhaven.com/a/asphalt_03) | Charlotte Baglioni và Dario Barresi |
| [Brushed Concrete](https://polyhaven.com/a/brushed_concrete) | Dimitrios Savva và Dario Barresi |
