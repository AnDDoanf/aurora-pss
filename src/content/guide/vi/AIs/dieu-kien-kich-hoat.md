---
title: "Điều kiện kích hoạt"
order: 12
level: "beginner"
---

### Điều kiện kích hoạt {#điều-kiện-kích-hoạt}

Mỗi dòng AI ghép một điều kiện với một hành động. Game xét các dòng từ trên xuống. **None** luôn thỏa, nên có thể dùng làm lệnh dự phòng ở cuối danh sách. Hành động hợp lệ đầu tiên của mỗi loại được ưu tiên. Cấp điện, chọn đạn và chọn mục tiêu là ba loại hành động riêng.

![Danh sách điều kiện AI trong game](/guide-images/vi/dieu-kien-kich-hoat.png)

#### Thứ tự thực thi

Ngắt điện khi phòng đang hồi chiêu và cấp điện trở lại khi phòng có thể hoạt động.

```ai-rules
Current Room On Cooldown => Set Zero Power
None => Set Maximum Power
```

Khi đảo thứ tự, lệnh cấp điện tối đa luôn được ưu tiên. Dòng kiểm tra hồi chiêu mất cơ hội đặt mức điện.

```ai-rules
None => Set Maximum Power
Current Room On Cooldown => Set Zero Power
```

#### Cài đặt cơ bản cho phòng tên lửa

Ba dòng này cấp điện, chọn loại đạn rẻ nhất hiện có và chọn ngẫu nhiên một phòng địch hợp lệ trong cùng một lượt xét.

```ai-rules
None => Set Maximum Power
None => Set Cheapest Items
None => Target Random Enemy Room
```

#### Ưu tiên phòng tên lửa địch

Dòng 3 kiểm tra xem phòng tên lửa nào của địch còn HP. Dòng 4 được dùng khi hết phòng tên lửa hợp lệ.

```ai-rules
None => Set Maximum Power
None => Set Cheapest Items
Enemy Missile Room HP > 0% => Target Enemy Missile Room
None => Target Random Enemy Room
```

#### Đổi mục tiêu sau khi thân tàu chịu sát thương

Ở mức HP đầy, phòng tên lửa nhắm ngẫu nhiên một phòng địch hợp lệ. Khi HP thân tàu thấp hơn mức đầu trận, dòng 3 ưu tiên phòng tên lửa địch nếu có mục tiêu hợp lệ. Dòng 4 là lệnh dự phòng.

```ai-rules
None => Set Maximum Power
None => Set Cheapest Items
Your Ship HP < 100% => Target Enemy Missile Room
None => Target Random Enemy Room
```

Xem [Danh sách điều kiện và hành động](/vi/guide/ais/condition-action-list) để tra tên và yêu cầu theo API game.

#### Các nhóm điều kiện hiện tại

Research và các bản vá mới đã bổ sung nhiều điều kiện ngoài HP và sự hiện diện trong phòng:

- **Tàu:** khiên, năng lượng khả dụng, crew hiện diện và phía tàu.
- **Phòng:** HP, EMP, năng lượng được cấp, reload, trạng thái queue, crew trong queue và kiểm tra tổng hợp **all rooms**.
- **Crew:** HP, stamina, combat, healing, queue, đã tới đích và đang ở tàu nào.
- **Đạn:** loại đạn được chọn, số lượng, hết đạn/đang reload, missile đang hoạt động và đạn của vũ khí tích charge.
- **Craft:** số craft phe ta hoặc địch, tách thành assault, defensive và default.
- **Trạng thái/mục tiêu:** loại phòng mục tiêu, superweapon, Bridge, freeze, weaken, vulnerability, suppression, poison và healing.

Điều kiện khả dụng phụ thuộc research và loại phòng/thực thể. Kiểm tra không hợp lệ sẽ bị ẩn nếu thực thể không có năng lượng, mục tiêu, đạn hoặc queue tương ứng.

Nguồn: [V0.999](https://blog.pixelstarships.com/2024/05/16/galaxy-patch-notes-v0-999/), [V0.999.20](https://blog.pixelstarships.com/2025/04/15/galaxy-patch-notes-v0-999-20/), [V0.999.50](https://blog.pixelstarships.com/2026/04/10/galaxy-patch-notes-v0-999-50/) và [V0.999.57](https://blog.pixelstarships.com/2026/07/06/galaxy-patch-notes-v0-999-57/).
