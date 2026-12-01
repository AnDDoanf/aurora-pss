---
title: "Cách cài đặt AI"
order: 11
level: "beginner"
---

## Cơ bản về AI {#cơ-bản-về-ai}

Mọi thứ trong game đều được điều khiển bởi AI (trí tuệ nhân tạo), tất nhiên chúng ta vẫn có thể chỉnh tay và điều phối các thủy thủ, nhưng AI không những tiện mà còn giúp ta định hình ra lối đánh của mình.

### Cách cài đặt AI {#cách-cài-đặt-ai}

Tại level 4, bạn có phòng CMD, phòng này có trị số Capacity và đó là số lệnh AI mà bạn có thể đặt được cho các phòng hay crew của mình.

![PSS guide illustration 22](/guide-images/vi/cach-cai-dat-ai.png)

Số dòng lệnh AI ở đây là 2:

![PSS guide illustration 23](/guide-images/vi/cach-cai-dat-ai-2.png)

#### Đọc lệnh AI theo thứ tự ưu tiên

Ví dụ Shield Overcharger minh họa cách đọc lệnh của phòng. Điều kiện ở bên trái, hành động ở bên phải. AI xét từng dòng được đánh số từ trên xuống dưới.

```ai-rules
Current Room On Cooldown => Set Zero Power
Your Ship Power Reduced > 25% => Set Zero Power
Enemy Cannon HP > 0% => Skip Next Power Action
Your Ship Shields > 75% => Set Power To 1
Enemy Cannon HP > 0% => Skip Next Power Action
Your Ship Has No Available Power => Set Power To 1
Your Ship Has Available Power => Increase Power By 1
Your Ship Shields > 75% => Skip Next Power Action
None => Increase Power By 1
None => Set Power To 1
```

Hai dòng đầu ngắt điện khi phòng đang hồi chiêu hoặc tàu đã mất nhiều điện. Nếu cả hai điều kiện đều chưa thỏa và pháo địch còn hoạt động, dòng 3 có thể bỏ qua lệnh cấp một điện ở dòng 4. Các dòng sau xét lượng điện còn trống và đặt lệnh dự phòng. **None** luôn thỏa, nên đặt nó sau các điều kiện có ưu tiên cao hơn. AI có thể quyết định cấp điện, chọn mục tiêu và xử lý các loại hành động khác trong cùng một lượt. [Thay đổi AI chính thức](https://blog.pixelstarships.com/2024/05/13/sneak-peak-v0-999-feature-update/)

Tra tên lệnh và yêu cầu trong [Danh sách điều kiện và hành động](/vi/guide/ais/condition-action-list).
