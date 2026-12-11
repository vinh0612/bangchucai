# Giọng đọc AI cho trò chơi bảng chữ cái

Trò chơi phát MP3 có sẵn trong `audio/`. Để tạo bộ MP3 bằng Azure Speech:

Yêu cầu: Node.js 18 trở lên. Script dùng REST API để tạo MP3; SSML đặt tốc độ chậm vừa và ngắt nghỉ nhẹ.

1. Tạo một Speech resource trong Azure và lấy **Key** cùng **Region** của resource. Tệp HTML không cần giữ các thông tin này.
2. Mở PowerShell tại thư mục `bangchucai` và đặt thông tin chỉ trong phiên hiện tại:

````powershell
$env:SPEECH_KEY = 'dán key Azure tại đây'
$env:SPEECH_REGION = 'region của resource'
node .\scripts\generate-audio.mjs
Remove-Item Env:SPEECH_KEY
Remove-Item Env:SPEECH_REGION
```

Script tạo 29 câu đọc yêu cầu tìm chữ, 5 lời khen, câu thử lại và 2 câu tổng kết. Toàn bộ dùng giọng nữ tiếng Việt `vi-VN-HoaiMyNeural`; câu đọc được đặt cùng tốc độ chậm vừa, trò chơi áp dụng cùng tốc độ phát 90% cho mọi MP3 và giữ cao độ tự nhiên. Tệp MP3 được lưu cạnh HTML trong `audio/`.

Không gửi key qua chat và không ghi key vào HTML/JavaScript. Chỉ chạy script sau khi đã có Speech resource; dịch vụ TTS có tính phí theo mức dùng.

Mở `gamebanchucai.html` để chơi. Nếu một MP3 chưa được tạo hoặc không phát được, game sẽ thử giọng đọc có sẵn trên máy.




Chỉ tạo lại câu đọc chữ c đã chỉnh phát âm theo âm /kəː/ cùng thanh huyền (cờ), giữ nguyên giọng Hoài My:

```powershell
node .\scripts\generate-audio.mjs --corrected-prompts
```


