---
title: "Teleport và Anti Teleport"
order: 10
level: "beginner"
---

### Teleport và Anti Teleport

Phòng Teleport triển khai và gọi boarder trở về; phòng anti-teleport cản hoặc đẩy chúng. Crew quay về cần Teleport Room gốc còn hoạt động và không thể quay về khi tàu gốc đang cloak.

#### Các họ phòng dịch chuyển và chống đổ bộ

- **Triển khai crew** — [Teleport](/vi/library/rooms/18) đưa boarder tới phòng địch; [Mass Teleporter](/vi/library/rooms/703) có thể chuyển nhiều crew mỗi lần nạp. V0.999.60 thay đổi reload của Teleport, Mass Teleporter và Teleport Repulsor. Xem giá trị theo cấp phòng trước khi đồng bộ AI.
- **Đón hoặc đẩy boarder** — [Teleport Interdictor Gate](/vi/library/rooms/781) đổi điểm đến của đợt dịch chuyển sang phòng chứa cổng. [Teleport Repulsor](/vi/library/rooms/782) cản một lượt dịch chuyển khi đã nạp, giữ crew địch trên tàu gốc.
- **Chặn đường sau khi đổ bộ** — [Security Gate](/vi/library/rooms/263), [Small Gas Trap](/vi/library/rooms/438) và họ [Zaki Tentacle Garden / Disintegrator Gate](/vi/library/rooms/469). Security Gate có thể phát hiện và gây sát thương lên crew cloak kể từ V0.999.58. Chọn đường dẫn để crew sửa chữa và phòng thủ không bị cô lập khi địch vào.

Nguồn: [giới thiệu phòng Hull 13](https://blog.pixelstarships.com/2024/09/06/sneak-peak-level-13-rooms-and-modules/), [Hull 14 V0.999.55](https://blog.pixelstarships.com/2026/06/17/hull-14-major-update-patch-notes-v0-999-55/) và [ghi chú V0.999.58–60](https://blog.pixelstarships.com/2026/08/17/galaxy-patch-notes-v0-999-60/).

#### Cơ chế của phòng TLP {#cơ-chế-của-phòng-tlp}

![PSS guide illustration 21](/guide-images/vi/teleport-va-anti-teleport.png)

Phòng Teleport (TLP) là một phòng 2×3, nó có ba slot để crew mỗi bên có thể đứng. Trong phòng TLP có một cổng dịch chuyển, đây cũng là một vị trí mà crew có thể đứng vào được, một khi crew đã bước vào cổng dịch chuyển và cổng đã được nạp đầy năng lượng cũng như không bị EMP, thì crew sẽ được dịch chuyển sang phòng mục tiêu ở phía tàu địch.

Tất cả các crew sau khi được khớp lệnh target phòng mục tiêu ở tàu địch thì đều sẽ tiến về phía phòng TLP, cụ thể hơn là về phía cổng dịch chuyển trong phòng đó. Crew đầu tiên đến được cổng sẽ đứng vào cổng và các crew khác sẽ xếp hàng chờ. Nhưng điều đặc biệt ở đây là chúng không đứng vào bất kỳ slot phòng nào trong phòng dịch chuyển, do phòng target của chúng không phải là phòng dịch chuyển.

Do không đứng vào slot phòng, các crew đang xếp hàng chờ ở cổng dịch chuyển sẽ không tham gia combat tay đôi. Chúng không bắn nhau với crew địch, và cũng không bị crew địch ngắm bắn. Chúng cũng không target phòng TLP đang đứng nên cũng sẽ không sử dụng kỹ năng tấn công tại phòng TLP đang đứng. Tuy vậy chúng vẫn sẽ nhận sát thương crew do súng của tàu địch dội lên phòng TLP, hay do kỹ năng đến từ combat xảy ra giữa hai phe trong phòng.

Tàng hình sẽ khiến cổng dịch chuyển của đối phương không thể định vị và đổ bộ crew được.

Khi crew đổ bộ trở về, chúng xuất hiện tại cổng dịch chuyển của mình rồi mới di chuyển tới phòng mục tiêu tiếp theo. Từ V0.999, việc trở về đòi hỏi Teleport Room phải hoạt động; crew đổ bộ không thể trở về khi tàu gốc đang cloak.

Nguồn: [Galaxy Patch Notes V0.999](https://blog.pixelstarships.com/2024/05/16/galaxy-patch-notes-v0-999/).

#### Phòng bảo vệ mở rộng {#phòng-bảo-vệ-mở-rộng}

![PSS guide illustration 105](/guide-images/vi/teleport-va-anti-teleport-2.png)

Disintegrator Gate (DG, 2×2)

![PSS guide illustration 106](/guide-images/vi/teleport-va-anti-teleport-3.png)

Small Gas Trap (-, 1×2)

Current references: [V0.999](https://blog.pixelstarships.com/2024/05/16/galaxy-patch-notes-v0-999/), [V0.999.16](https://blog.pixelstarships.com/2024/12/17/ugc-stickers-galaxy-patch-notes-v0-999-16/), [Hull 14 V0.999.55](https://blog.pixelstarships.com/2026/06/17/hull-14-major-update-patch-notes-v0-999-55/), and [V0.999.57](https://blog.pixelstarships.com/2026/07/06/galaxy-patch-notes-v0-999-57/).
