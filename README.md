# Backend Recall

Trang web tĩnh để ôn câu hỏi phỏng vấn backend (middle/senior): đọc câu hỏi, tự trả lời,
mở đáp án, giải thích và câu hỏi đào sâu. Tiến độ "đã trả lời" lưu trong trình duyệt
(localStorage), nên mỗi thiết bị có tiến độ riêng.

## Chạy local

```bash
./serve.sh
```

Mở [http://localhost:8000](http://localhost:8000).

- `←` / `→`: chuyển câu · `Space`: xem đáp án · `Enter`: đánh dấu đã trả lời.

## Deploy (Cloudflare Pages)

Bản deploy chỉ chứa phần câu hỏi. Kết nối repo với Cloudflare Pages:

- Build command: `sh scripts/build-questions-site.sh`
- Build output directory: `dist`

Mỗi lần push lên `main` sẽ tự deploy lại. Build thử ở máy: `sh scripts/build-questions-site.sh`
rồi mở `dist/index.html`.

## Bộ câu hỏi ôn tập

Mỗi file trong `data/questions/` nối thêm câu hỏi vào `globalThis.BACKEND_RECALL_QUESTION_BANK`.
Có 10 chủ đề: SQL, Java & Spring, Go, System Design, Microservices & DDD, Mạng & OS, Redis & Kafka,
Docker/K8s & CI/CD, Security và Behavioral (trường `example` của câu hành vi là câu trả lời mẫu theo STAR).
Mỗi câu có `followUps`: các câu hỏi đào sâu interviewer hay hỏi tiếp, hiển thị dạng thu gọn để tự trả lời trước. Thêm chủ đề mới cần khai báo ở
`QUESTION_CATEGORIES` trong `app.js`, thêm thẻ `<script>` trong `index.html` và tên file trong test.
Thứ tự trong mảng là thứ tự học: các câu cùng `section` đặt liền nhau, đi từ nền tảng tới
nâng cao, trong mỗi section câu `middle` đứng trước `senior`.

```js
{
  id: "sql-middle-01",        // <chủ đề>-<level>-<số>; giữ nguyên để không mất tiến độ đã lưu
  level: "middle",            // middle | senior
  section: "Index",           // nhóm trong mục lục
  topics: ["index", "btree"],
  question: "...",
  answer: "Kết luận ngắn 1–3 câu.",
  explanation: ["Đoạn 1: cơ chế", "Đoạn 2: vì sao / bẫy hay gặp", "Đoạn 3: khi nào không áp dụng"],
  example: String.raw`-- code minh họa (tùy chọn)`,
  followUps: [                // ít nhất 3 câu hỏi đào sâu
    { question: "Câu hỏi tiếp theo?", answer: "Đáp án ngắn." },
  ],
}
```

`tests/test_question_datasets.py` kiểm tra schema, id và câu hỏi không trùng, độ dài phần giải
thích, và thứ tự section/level.

