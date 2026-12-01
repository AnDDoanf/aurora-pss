---
title: "Giao tranh và thứ tự thực thi lệnh"
order: 8
level: "beginner"
---

#### Vị trí xuất phát và ô đứng trong phòng

**Origin Room** là phòng xuất phát. **Current Room** là phòng thủy thủ đang đứng. **Target Room** là phòng mà lệnh hiện tại chỉ định. Thủy thủ có thể đang ở một phòng nhưng đang nhắm phòng khác.

Số ô đứng trong mỗi phòng có giới hạn. Hai phe có thể đứng đối diện nhau trong cùng một phòng. Sau khi vào vị trí, thủy thủ đủ điều kiện có thể hỗ trợ phòng, sửa phòng hoặc đánh thường. Chừa đường từ phòng xuất phát đến mục tiêu, kiểm tra cửa và thang, rồi xem có bao nhiêu người cùng đi vào một phòng.

![Vị trí đối diện của thủy thủ hai phe](/guide-images/vi/co-che-combat-cua-crew.png)

Phòng đông người dễ chịu kỹ năng diện rộng. Kỹ năng theo phòng có thể tác động đến thủy thủ đang di chuyển dù giao tranh thường chưa bắt đầu. Đặt đội phòng thủ gần điểm địch có thể vào. Khi đổ bộ, tính thời gian di chuyển và các hiệu ứng cản đường của địch.

#### Mẫu lệnh

| Vai trò | Vị trí xuất phát | Lệnh chọn mục tiêu mẫu, theo thứ tự ưu tiên |
| --- | --- | --- |
| Pháo thủ | Trong phòng vũ khí cần hỗ trợ. | Dùng phòng vũ khí làm phòng xuất phát. Cuối danh sách đặt **None → Target Origin Room**. Chỉ thêm lệnh rời phòng khẩn cấp khi chiến thuật cần. |
| Sửa chữa | Cách hệ thống quan trọng một đoạn ngắn. | **Origin Room HP < 100% → Target Origin Room** cho người sửa phòng cố định. Người sửa lưu động có thể dùng **Friendly Room HP ≤ 50% → Target Condition Room**, rồi **None → Target Origin Room**. |
| Chống đổ bộ | Gần phòng dịch chuyển, lò phản ứng hoặc nơi địch hay đáp xuống. | **Friendly Room Has Enemy Crew → Target Condition Room**, rồi **None → Target Origin Room**. Với người cần đứng giữ một chốt, ưu tiên lệnh theo phòng xuất phát. |
| Hỗ trợ chiến thuật (Utility Crew) | Trong phòng phe mình cần hỗ trợ, hoặc gần phòng dịch chuyển có điện nếu được giao mục tiêu trên tàu địch. | Khi hỗ trợ phòng phe mình, dùng **None → Target Origin Room** làm lệnh dự phòng và đặt riêng thời điểm **Use Special Power**. Khi đổ bộ, chọn phòng địch rồi giữ kỹ năng đến khi tới nơi. Thủy thủ Athletes kích hoạt Team Spirit khi tấn công hoặc sửa chữa trong phòng bị ảnh hưởng. |
| Đổ bộ | Gần phòng dịch chuyển có điện và có lối tiếp cận. | Chọn phòng địch làm mục tiêu. Khi đường dịch chuyển khả dụng, thủy thủ sẽ đi qua phòng dịch chuyển. Đồng bộ thời điểm người đi đầu và cả đội đến nơi. |

Xem ai đến trước và phe địch hành động thế nào trong bản xem lại. [Dịch chuyển và chống dịch chuyển](/vi/guide/rooms/teleport-va-anti-teleport) giải thích đường đổ bộ.

#### Đặt tên và thứ tự thực thi lệnh

Thứ tự ưu tiên của thủy thủ quyết định ai hành động trước khi nhiều thủy thủ cùng phe sẵn sàng làm một việc. Trò chơi xếp thứ tự theo chữ và số trong tên. Dùng Name Tag để đổi tên. Nhà phát triển xác nhận ký tự số có thứ tự ưu tiên cao hơn chữ cái. [Thay đổi thứ tự ưu tiên chính thức](https://blog.pixelstarships.com/2022/10/31/introducing-the-galactic-council/)

Nếu **Z Repair** và **A Repair** có cùng lệnh chọn phòng để sửa và cùng đủ điều kiện trong một tick, **Z Repair** có thứ tự chữ cái cao hơn và được xử lý trước. Cả hai vẫn có thể chạy lệnh nếu điều kiện tiếp tục đúng. Nếu muốn chỉ gọi người thứ hai khi cần, đặt ngưỡng HP thấp hơn hoặc giao mục tiêu khác cho người đó.

![Hai thủy thủ cùng đủ điều kiện chạy lệnh sửa chữa trong cùng một nhịp. Z Repair được xử lý trước A Repair.](/guide-images/vi/co-che-combat-cua-crew-command-order.webp)

Thứ tự dòng lệnh trong AI của từng thủy thủ cũng quan trọng. Đặt lệnh cụ thể trước lệnh dự phòng chung. Quãng đường, mục tiêu hiện tại và yêu cầu riêng của kỹ năng có thể thay đổi thời điểm mỗi người đủ điều kiện. Hãy thử trong trận tập với đúng vị trí xuất phát dự kiến.

#### Khi nào dùng kỹ năng

![Hai thủy thủ đối địch trong cùng một phòng, với số HP hiển thị](/guide-images/vi/co-che-combat-cua-crew-2.png)

- **Một kẻ đổ bộ tới trước.** Giữ Critical Strike cho địch đầu tiên trong phòng phòng thủ. Dùng First Aid sau khi đã mất đủ máu và vẫn sống được đến lúc kích hoạt.
- **Nhiều địch tập trung trong lò phản ứng.** Dùng Lethal Gas để đánh cả nhóm hoặc Cryo Blast để câu giờ cho đội sửa chữa. Đặt người phòng thủ gần đó để tới khi địch còn tập trung.
- **Lò phản ứng bị dồn hỏa lực.** Cho người sửa ưu tiên đi trước và giữ Urgent Repair cho lúc phòng đã hư hại đáng kể. Đặt ngưỡng thấp hơn cho người thứ hai để các hệ thống khác vẫn có người trực.
- **Thủy thủ cần qua phòng nguy hiểm.** Phase Shift bảo vệ người đang di chuyển.

Xem [Kích hoạt kỹ năng và AI](/vi/guide/crews/ky-nang-cua-crew) để đặt riêng lệnh chọn phòng và lệnh dùng kỹ năng. [Thay đổi thủy thủ và Stasis chính thức](https://blog.pixelstarships.com/2024/04/09/galaxy-patch-notes-v0-998-16/)

#### Khắc chế bằng thủy thủ hỗ trợ

| Chiến thuật của địch | Cách bố trí | Thời điểm |
| --- | --- | --- |
| Dồn hỏa lực đầu trận vào phòng quan trọng | Đặt thủy thủ có **Stasis Shield** trong phòng dự kiến bị nhắm. | Dùng ngay trước khi đợt tấn công chạm mục tiêu. Stasis cũng tạm dừng hoạt động của phòng, nên nếu kịp, hãy để phòng kích hoạt trước. Lò phản ứng ngừng cấp điện trong thời gian Stasis. |
| Địch tàng hình, đổ bộ hoặc khai hỏa trước | Đặt thủy thủ có **Rush Command** trong Cloak Generator, phòng dịch chuyển (TPL) hoặc Ion Cannon. | Dùng Rush khi phòng còn tiến độ nạp để cộng thêm. Tận dụng lượt kích hoạt sớm để tàng hình trước loạt bắn, đưa đội đổ bộ sang trước khi địch khóa TPL hoặc bắn Ion Cannon trước lượt phòng thủ của địch. |
| EMP khóa Cloak, TPL hoặc Ion Cannon | Dùng **ba thủy thủ Athletes** để mở **Team Spirit**. Bố trí một người trong phòng cần khôi phục. | Khi người đó tấn công hoặc sửa chữa đủ điều kiện trong phòng, perk xóa hiệu ứng bất lợi như EMP và có **hồi chiêu 8 giây**. Tạo cơ hội sửa phòng bị hư hoặc đánh kẻ đổ bộ. EMP chỉ gây hiệu ứng có thể khiến người đang trực chưa có hành động để kích hoạt perk. |
| Máy phát khiên địch sắp nạp khiên trong đợt giao tranh đầu tiên | Đổ bộ vào Shield Generator với **System Hack** hoặc **Ultra Dismantle**. Canh loạt bắn của mình trùng với thời gian phòng bị khóa. | **System Hack** giữ tiến độ nạp đứng yên khi EMP còn hiệu lực. Phòng giữ tiến độ đã tích lũy, nên giãn cách các lượt vô hiệu hóa nếu cần khóa lâu hơn. Dùng **Ultra Dismantle** sau khi đội đổ bộ hoặc vũ khí đã bào HP phòng để phá phòng cho đến khi địch sửa lại. |

[Điều kiện và hồi chiêu của Athletes](https://blog.pixelstarships.com/2025/06/18/galaxy-patch-notes-v0-999-25/) · [EMP và tiến độ nạp phòng](https://blog.pixelstarships.com/2025/04/15/galaxy-patch-notes-v0-999-20/)
