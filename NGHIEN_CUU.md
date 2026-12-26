# Từ kho Astra đến mô hình Bách khoa Hà Nội

## Dấu ấn Bách khoa và sự kiện trong mô hình

Các sự kiện được ghép vào cùng một ngày giả lập để người xem khám phá. Giờ bắt đầu, số nhân vật, chuyển động, diễn biến và kết quả là tham số của ứng dụng. Khi chọn **Giờ Hà Nội**, chương trình dùng giờ hiện tại trên thiết bị để chọn cảnh theo các khung đó.

| Mốc tham khảo | Cách thể hiện |
| --- | --- |
| [Thư viện HUST giới thiệu các góc đặc trưng](https://library.hust.edu.vn/vi/node/826) | Đường đôi gần C9 có hai hàng ghế. Thang ngoài nhà C9 có lan can đỏ. Hồ Tiền có hoa súng và liễu. Kích thước các vế thang và mật độ hoa được ước dựng. |
| [Ảnh HAW Hamburg chụp trước C1](https://www.haw-hamburg.de/fileadmin/International/Bilder/HaMoNee/HUST_Visit_May22_01.png) | Dựng chữ I, trái tim, B và K thành khối trên bệ bánh xe. Vị trí đặt lệch trục chính để giữ lối qua sảnh. Cờ, lẵng hoa trang trí và nhóm chụp ảnh do ứng dụng tạo. |
| [Lễ trao bằng tại C2](https://hust.edu.vn/vi/news/hoat-dong-chung/ngay-tot-nghiep-va-su-khoi-dau-moi-655892.html) và [đợt tháng 5 năm 2026](https://scls.hust.edu.vn/vi/news/dao-tao-cong-tac-sinh-vien/hon-2-900-sinh-vien-bach-khoa-ha-noi-nhan-bang-tot-nghiep-dot-thang-5-660.html) | Tham khảo lễ phục và bố cục sân khấu. Người trong mô hình là nhân vật hư cấu. Bìa kỷ niệm và bảng chúc mừng chỉ xuất hiện trong hoạt cảnh. |
| [HUST Robot Arena 2022 tại quảng trường thư viện](https://sme.hust.edu.vn/vi/news/tin-bai/hust-robot-arena-2022-tran-chien-cuoi-cung-283.html) | Sân nhỏ với hai robot tự dựng, giữ vòng tròn để ghi điểm. Màu đội, luật, thời lượng và kết quả đều do dự án đặt. |
| [HUST giới thiệu sân bóng cỏ nhân tạo](https://ts.hust.edu.vn/tin-tuc/10-ly-do-chon-dai-hoc-bach-khoa-ha-noi) và [bản đồ khu B](https://www.openstreetmap.org/#map=19/21.00577/105.84686) | Dùng sân phía tây để diễn hoạt trận giao lưu 5 người mỗi bên. Tỉ số tính từ thời gian mô phỏng và kịch bản chuyền, sút, cứu bóng. |

Sơ đồ nối các điểm bằng nét đứt theo thứ tự hành trình. Có thể đến thẳng từng điểm hoặc đi bộ tự do. Trạng thái các điểm đã ghé nằm trong bộ nhớ của phiên mở trang. Chức năng ảnh kỷ niệm chỉ lấy khung hình từ canvas 3D, thêm nhãn địa điểm và giờ trong cảnh, tạo JPEG cục bộ khi người xem yêu cầu.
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

## Tỷ lệ khuôn viên và phòng mẫu B8

- [HUST Quick Facts](https://www.hust.edu.vn/en/about/quick-facts-141958.html) công bố diện tích khoảng 26 ha. [Biểu 19 năm học 2022–2023](https://hust.edu.vn/uploads/sys/ba-cong-khai/bm19_thong-tin-csvc-nam-hoc-2022-2023.pdf) ghi diện tích đất tại trụ sở chính 256.520,6 m². Hai nguồn có mức làm tròn và thời điểm công bố khác nhau.
- [Ranh khuôn viên trên OpenStreetMap](https://www.openstreetmap.org/relation/16092230) được chiếu lên cùng lưới mét với các công trình. [site-boundaries.js](src/site-boundaries.js) lưu 11 đường bao ngoài có trong bản trích xuất. Thiếu phần tử 1237202846. Tọa độ làm tròn đến đềximét. Tổng theo công thức diện tích đa giác là 261.063,01 m², xấp xỉ 26,11 ha. Đây là ước lượng theo dữ liệu bản đồ, không có giá trị địa chính. Dữ liệu dẫn xuất © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Đường bao C, D và Hồ Tiền chiếm khoảng 14,52 ha. Ba đường bao khu B kể cả B4 chiếm khoảng 5,14 ha. Phần còn lại gồm khu thể thao và các cơ sở khác. Cảnh 3D giữ đơn vị mét giữa các tòa nhà. Đường công cộng và nhà phố nằm trong tầm nhìn cũng xuất hiện trong cảnh. Đường rào có chừa cổng, lối đi và khoảng lùi theo tường nhà. Mẫu trụ và màu sơn là ước dựng. Khi đi bộ, góc nhìn mặc định theo cạnh dài màn hình là 74°, có thể chỉnh từ 60° đến 94°.
- Mô tả của người từng quan sát phòng là căn cứ cho diện tích gần 36 m², ba bộ giường tầng chia 2 + 1, hai buồng vệ sinh và tắm ở góc cuối bên phải, tám ngăn tủ đối diện chia hai hàng bốn ngăn. Mô hình chọn hai giường phía trái và một phía phải khi đứng ở cửa. Chiều rộng 4,8 m, sâu 7,5 m tính cả hai buồng, chiều cao thông thủy 3,13 m, màu tường, thiết bị, đồ đạc và ký hiệu phòng đều được ước dựng. Bốn tầng dựa trên [bài viết về khu nội trú Bách khoa](https://giaoduc.net.vn/ky-2-ngo-ky-tuc-xa-cua-dan-ky-thuat-bach-khoa-post19922.gd). Chưa có bản vẽ hoàn công hoặc số đo hiện trạng.
- Mỗi tầng B8 có hai phòng mẫu có thể đi vào. Nội thất chi tiết được tái sử dụng theo tầng và hướng nhìn. Sơ đồ, vật cản, cửa buồng, ghế, vòi nước và điểm đứng đều dùng hệ tọa độ gốc tại cửa. Mỗi buồng có cửa xếp bảy lá với ray trượt. Va chạm giữ lối đi đóng đến khi cửa trượt gần hết hành trình. Mỗi phòng có trạng thái cửa độc lập. Vòi sen và lavabo chạy riêng. Gương mờ dùng vật liệu phản sáng để hạn chế số lần dựng cảnh.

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

## Nội thất và cách kiểm chứng

### Giảng đường C7

- [Sơ đồ tầng 1 dùng tại hội nghị REV-ECIT 2025](https://rev-ecit.vn/sites/default/files/File2025/z7327671341271_7b9e987b671efdc8dd39d8c996bdc7af.jpg) được xoay theo trục đường Trần Đại Nghĩa và đặt trong đường bao C7. Trên sơ đồ, lối phía nhà D3 dẫn tới sảnh có quầy lễ tân. Hai sân trời nằm giữa ba cánh nhà. Phòng 109 ở cuối trục hành lang, phía đường Trần Đại Nghĩa. [Báo cáo thường niên của trường, trang 7](https://hust.edu.vn/uploads/sys/about/20240718_bao-cao-thuong-nien-2023-ver-7.pdf#page=7) xác nhận hai tầng dưới có giảng đường.
- [Ảnh sinh hoạt tại C7-109](https://fpt.hust.edu.vn/vi/news/tin-tuc/sinh-hoat-ngoai-khoa-nhom-chuyen-mon-lich-su-dang-cong-san-viet-nam-hoc-ky-2024-2-302798.html) cho thấy bàn gỗ, khung thép, lưới ngăn bàn, rèm cuốn, dầm tối, quạt trần, máy chiếu và đèn treo. Hình khối sân trời theo [ảnh khánh thành](https://hust.edu.vn/uploads/sys/news/2023_06/cbo_0362.jpg). Vật liệu kính và cửa dựa trên [mô tả của nhà cung cấp](https://eurowindow.biz/tin-tuc/tin-du-an/san-pham-eurowindow-hien-dien-trong-thiet-ke-toa-nha-c7-dh-bach-khoa-ha-noi.html).
- Mô hình dùng 80 chỗ trong lớp. Số chỗ, hai cửa mở ra hành lang, vị trí đồ đạc và nội dung tiết Giải tích mang tính minh họa. Các phòng có biển số dọc hành lang chủ yếu là mặt ngoài.

### Thư viện Tạ Quang Bửu

- [Sơ đồ các tầng năm 2022](https://library.hust.edu.vn/sites/default/files/So%20do%20th%C6%B0%20vien%202022.pdf) được dùng để đặt sảnh, các ô dịch vụ, đường đến thang máy và phòng 411. [Tư liệu của thư viện](https://library.hust.edu.vn/vi/node/44), [hình ảnh phòng đọc](https://library.hust.edu.vn/vi/node/537) và [phóng sự về không gian thư viện](https://congly.vn/kham-pha-thu-vien-truong-dai-hoc-lon-nhat-viet-nam-173443.html) giúp đối chiếu đường cong quanh khoảng thông tầng, hoa văn nền, hệ giá sách, ghế và quạt.
- Hai mặt sàn chính được dựng ở cao độ 1,554 m và 13,05 m trong hệ tọa độ mô hình. Chức năng phòng theo sơ đồ tại thời điểm công bố. Cao độ, khoảng cách và hoạt động bên trong đều được mô phỏng.

### Hội trường C2

- Bố cục, màu ghế, rèm, tiêu âm và bục phát biểu được đối chiếu bằng [ảnh khán phòng từ Trường Cơ khí](https://sme.hust.edu.vn/uploads/sme/news/2025_07/img_1841a-1536x1024.jpg), [ảnh sân khấu](https://sme.hust.edu.vn/uploads/sme/news/2025_07/dsc_1222-1536x1017.jpg) cùng [tư liệu cải tạo C2](https://hust.edu.vn/vi/news/hop-tac-doi-ngoai-truyen-thong/dai-hoc-bach-khoa-ha-noi-va-pvcombank-to-chuc-le-ban-giao-gan-bien-cong-trinh-hoi-truong-c2-656150.html).
- Mô hình chia 840 ghế thành ba dãy theo chiều ngang và dùng 19 bậc phía sau. Có lối lên sân khấu và một phòng hội thảo nối với sảnh. Số ghế và vị trí tương đối giữa các phòng là ước dựng. Tư liệu được chụp ở nhiều thời điểm nên có thể khác hiện trạng sau cải tạo.

### Khu nội trú phía đông đường Trần Đại Nghĩa

- [Bản đồ khu B](https://www.openstreetmap.org/#map=18/21.00585/105.84691) được lấy thêm trong vùng 105,84555–105,85155° Đông và 21,002–21,008° Bắc. [dorm-data.js](src/dorm-data.js) dùng cùng phép chiếu với khối C và D. Tệp lưu 11 đường bao có nhãn B3, B5, B5b, B6, B7, B7bis, B8, B9, B10, B13 và B13b, 28 tuyến đường, bốn sân và 11 công trình phụ. Dữ liệu dẫn xuất © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Các mặt đứng 3D được căn theo trục gần nhất và giản lược góc vát, khác đôi chút so với đường bao trên sơ đồ.
- [HUST năm 2016](https://hust.edu.vn/vi/sinh-vien/sinh-vien-hien-tai/ky-tuc-xa-51010.html) thống kê 10 dãy. Bản đồ có thêm nhãn B7bis nên số khối vẽ không đại diện cho số dãy đang vận hành. [Bài khảo sát năm 2011](https://giaoduc.net.vn/ky-2-ngo-ky-tuc-xa-cua-dan-ky-thuat-bach-khoa-post19922.gd) là căn cứ tham khảo cho B10 năm tầng, B5b và B13b một tầng, B6 và B9 bốn tầng. B7bis được ước dựng theo các dãy liền kề.
- [Tư liệu tuyển sinh của HUST](https://ts.hust.edu.vn/tin-tuc/10-ly-do-chon-dai-hoc-bach-khoa-ha-noi) mô tả phòng B10 rộng tới 60 m² cho 12 người, phòng B6 và B9 rộng 35–40 m² cho 8–10 người. Mô hình chọn 5,75 × 10,30 m cho B10 và 4,75 × 8,34 m cho B6, B9. Mỗi phòng có sáu hoặc bốn bộ giường đôi xếp tầng. Đã đối chiếu màu sơn, giường sắt và đồ dùng với [ảnh khu nội trú dịp 2/9/2025](https://vtv.vn/dai-hoc-bach-khoa-ha-noi-bo-tri-1200-cho-o-mien-phi-cho-nguoi-dan-dip-quoc-khanh-2-9-100250828111629939.htm). [Sân tập và sân bóng](https://ts.hust.edu.vn/en/news/co-so-vat-chat-thuoc-loai-tot-nhat-trong-cac-truong-dai-hoc) và [ảnh nhà B1](https://research.hust.edu.vn/soict) được dùng để định hình các công trình lân cận.
- Với B6, B9 và B10, còn thiếu bản vẽ hoàn công và số đo tại chỗ. Cao độ sàn đầu 0,55 m, nhịp tầng 3,54 m, hướng vào, cầu thang hai vế, mã phòng và hai phòng mở trên mỗi tầng là lựa chọn thiết kế. 26 phòng dùng chung tám bộ hình học, có vùng va chạm và ghế riêng. Sơ đồ thể hiện phần đi được trong mô hình. Ban công sau, khu vệ sinh và phòng đóng cửa chưa có lối vào.

### Thang máy thư viện

[Hồ sơ bảo trì thang máy](https://dauthau.asia/ketqua/luachon-nhathau/bao-tri-bao-duong-thang-may-nha-d8-va-02-thang-mitsubishi-thu-vien-ta-quang-buu-1190380.html) đề cập hai thang Mitsubishi tại thư viện. Mô hình dựng một cabin hoạt động giữa sảnh tầng 1 và khu phòng đọc tầng 4. Cửa tầng, cửa cabin, thời gian đóng mở, vị trí nút, lớp ốp và hành trình 5,8 giây được mô phỏng. Camera đi cùng sàn cabin, cửa đóng chặn lối qua ngưỡng. Chưa có căn cứ để gắn thang máy cho B6, B8, B9 hoặc B10.

### Tối ưu dựng hình

- Mỗi cánh B8 tạo nội thất khi đến gần và giữ lại để dùng ở các tầng khác. Hai cánh dùng chung các ảnh chất liệu lớn. Sân trường không cần tải trước hình học giường, tủ, WC và nhà tắm. Bản đồ dùng tọa độ mét nên có thể xác định vị trí và mở phòng trực tiếp.
- Trình dựng ưu tiên vẽ các bề mặt đặc trước bầu trời, cho phép loại phần bầu trời bị tường che. Khi độ phân giải tự động xuống khoảng 81%, số mẫu tính bóng tiếp xúc giảm từ 14 xuống 8. Trong cabin và khu khép kín của hội trường C2, hiệu ứng quầng nắng được tắt.
- Khi có nhiều người, chương trình chia khu vực tránh nhau thành các dải rộng 4 m có vùng chồng lấn. Phần cơ thể không xoay riêng sử dụng trực tiếp ma trận của khớp cha.

### Kiểm tra

Các ảnh trong `gallery/rooms` được chụp trực tiếp từ trình duyệt khi chạy ứng dụng. Hình ảnh và sơ đồ tham khảo ở trên chỉ dùng để đối chiếu. Sơ đồ dùng hàm lấy mẫu mặt sàn hoặc kích thước đồ đạc từ mô hình phòng. Bài thử tự động kiểm tra các đường đi có thể nối liền và độ chênh cao giữa các bước. Việc này kiểm tra tính nhất quán bên trong mô hình, chưa xác minh được kích thước thực địa.
