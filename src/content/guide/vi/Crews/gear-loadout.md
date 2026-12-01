---
title: "Luyện tập thủy thủ và Gear Loadout"
order: 10
level: "beginner"
---

#### Điểm luyện và sức chứa

Dùng bài tập trong Gym hoặc Academy và vật phẩm luyện tập để dồn điểm cho chỉ số cần dùng. HP, ATK, RPR, ABL, STA, PLT, SCI, ENG và WPN dùng chung một quỹ điểm. Xem sức chứa và số điểm đã dành cho từng chỉ số trong [Luyện tập thủy thủ](/vi/tools/training).

![Thanh điểm luyện tập](/guide-images/vi/gear-loadout-training-bar.png)

Mức thường gặp từ 50 điểm cho Common đến 100 cho Special. Legendary mặc định có 130 điểm ở bản 1.0. Từng mẫu thủy thủ có thể khác. Công cụ cộng **6 TP** sau một lần CRISPR và **tổng 10 TP** sau hai lần. Ví dụ, thủy thủ gốc 90 điểm có **100 TP** sau hai lần. [Sức chứa luyện của Legendary](https://blog.pixelstarships.com/2026/10/16/sneak-peek-pixel-starships-1-0/) · [Nâng cấp CRISPR](https://blog.pixelstarships.com/2024/05/13/sneak-peek-v0-999-feature-update/)

#### Chọn bài tập

1. Chọn chỉ số theo vai trò. Pháo thủ thường bắt đầu với WPN, đội sửa lưu động với RPR hoặc STA, và người dùng kỹ năng với ABL.
2. So sánh mức điểm có thể nhận, thời gian, độ mệt và yêu cầu phòng. Con số tối đa là mức có thể đạt khi quay kết quả. Bài có mức đảm bảo sẽ cộng vào chỉ số chính trước. [Thay đổi về điểm đảm bảo](https://blog.pixelstarships.com/2022/01/08/galaxy-patch-notes-v0-988/)
3. Chừa đủ TP cho chỉ số chính và để thủy thủ hồi độ mệt trước bài dài kế tiếp. Xem [luyện tập nâng cao](/vi/guide/crews/phuong-phap-train-crew-nang-cao) để chọn cách luyện khi gần đầy thanh điểm.

#### Độ mệt và mức tăng giảm dần

Luyện liên tục làm tăng độ mệt. Chỉ số đã luyện nhiều có thể tăng ít dần khi gần chạm sức chứa của thủy thủ. Kiểm tra khoảng điểm dự kiến và mức đảm bảo của bài trước khi dùng vật phẩm hiếm. Chừa đủ điểm trống cho kết quả bạn muốn.

![Các biểu tượng độ mệt trong game, từ khỏe đến kiệt sức](/guide-images/vi/gear-loadout-fatigue.png)

#### Chỉ số trang bị

Mở [Gear Loadout](/vi/inventory), thêm thủy thủ rồi nhập điểm luyện và trang bị. Dùng đúng chỉ số của món đồ bạn sở hữu, kể cả các dòng đã quay lại. Mỗi thủy thủ có tổ hợp ô riêng cho đầu, thân, chân, vũ khí, phụ kiện và thú cưng.

Mỗi món cộng chỉ số chính và các dòng phụ đã quay. Trang bị Heroic có thể có một dòng phụ, còn Legendary có thể có hai. Bản 1.0 giới hạn dòng phụ thứ hai của Legendary ở một nửa mức trần của dòng đầu. Giữ phần thập phân của HP và STA từ trang bị, chẳng hạn **+1,5 HP** hoặc **+2,4 STA**. [Thay đổi trang bị bản 1.0](https://blog.pixelstarships.com/2026/11/12/version-1-0-is-now-available-galaxy-patch-notes-v1-0/)

#### Công thức tính chỉ số cuối

Trong công cụ, **base** là chỉ số thiết kế ở cấp tối đa. **TP** là số điểm dành cho chỉ số đang tính. **Gear** là tổng chỉ số chính và các dòng phụ của trang bị cộng vào đúng chỉ số đó.

| Chỉ số | Cách tính trong Gear Loadout |
| --- | --- |
| HP | Làm tròn `base × (1 + TP / 100)` đến số nguyên, sau đó cộng HP trang bị và giữ phần thập phân. |
| ATK, RPR, ABL, PLT, SCI, ENG, WPN | Làm tròn `base × (1 + TP / 100)` đến một chữ số thập phân, rồi cộng trang bị. |
| STA | Cộng điểm luyện STA nguyên với STA trang bị. Công cụ dùng điểm luyện STA theo giá trị trực tiếp. |
| FR | Cộng FR từ trang bị vào kháng lửa gốc. Công cụ không có điểm luyện FR. |

![12 HP gốc với 15 điểm luyện được làm tròn thành 14, sau đó cộng 1,5 HP trang bị thành 15,5 HP.](/guide-images/vi/gear-loadout-hp-example.webp)

**Ví dụ.** HP gốc 12 với 15 TP thành `round(12 × 1,15) = 14`. Trang bị +1,5 HP đưa tổng lên **15,5 HP**. SCI gốc 24 với 25 TP và +6,5 từ trang bị cho **36,5 SCI**. Luyện 8 điểm STA và trang bị +2,4 STA cho **10,4 STA**.

Khi xây dựng theo ABL, tính tổng trước rồi áp dụng [công thức của kỹ năng](/vi/guide/crews/ky-nang-cua-crew). ABL gốc 240 với 20 TP và +12 từ trang bị cho **300 ABL**, tương đương **7,5 giây** với kỹ năng dùng thời lượng theo frame ở 40 frame mỗi giây.
