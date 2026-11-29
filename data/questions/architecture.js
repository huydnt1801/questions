// System Design — thứ tự học: nền tảng → caching → dữ liệu → messaging → resilience → API & bảo mật → vận hành.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Nền tảng ----------
  {
    id: "architecture-middle-01",
    level: "middle",
    section: "Nền tảng",
    topics: ["scalability", "scale-up", "scale-out"],
    question: "Scale up và scale out khác nhau thế nào, mỗi cách có giới hạn gì? Vì sao scale out đòi hỏi service stateless, và trạng thái (session, file, cache) nên đặt ở đâu?",
    answer: "Scale up là tăng sức mạnh cho một máy (CPU, RAM, đĩa nhanh hơn): đơn giản, không phải sửa kiến trúc, nhưng có trần phần cứng, chi phí tăng phi tuyến, và vẫn là một điểm lỗi duy nhất. Scale out là thêm nhiều máy chia tải: gần như không có trần và chịu lỗi tốt hơn, nhưng đòi hỏi service stateless, cần cân bằng tải, và dữ liệu phải phân tán được.",
    explanation: [
      "Scale up thường là bước đầu tiên đúng đắn, đặc biệt với database. Một máy chủ hiện đại có hàng trăm core và vài TB RAM, đủ cho rất nhiều sản phẩm. Nó tránh được toàn bộ độ phức tạp của hệ phân tán.",
      "Scale out với tầng application stateless khá dễ: thêm instance sau load balancer. Phần khó là tầng có trạng thái (database, cache, queue). Ở đó scale out nghĩa là replication, sharding, và đối mặt với nhất quán dữ liệu, tức là thay đổi lớn về kiến trúc.",
      "Trong thực tế hai cách được kết hợp: scale out tầng web và worker, scale up database tới mức hợp lý, cộng thêm read replica và cache. Chỉ shard khi các cách khác đã cạn. Autoscaling theo tải chỉ khả thi với scale out.",
      "Scale out chỉ khả thi khi request nào cũng xử lý được bởi bất kỳ instance nào. Session trong RAM buộc dùng sticky session, mất phiên khi instance chết, và tải lệch. Hãy chuyển trạng thái ra kho dùng chung: session store (Redis), token tự chứa thông tin, file lên object storage, job state vào queue hay DB. Cache cục bộ vẫn chấp nhận được nếu chỉ là bản sao để tăng tốc và có thể mất bất kỳ lúc nào.",
    ],
    followUps: [
      {
        question: "Sticky session có nhược điểm gì?",
        answer: "Tải phân bố lệch (một instance giữ nhiều phiên nặng), mất phiên khi instance chết hay bị autoscale gỡ, deploy làm đứt phiên, và che giấu việc ứng dụng chưa stateless. Chỉ nên dùng tạm thời hay cho giao thức bắt buộc (WebSocket gắn với một instance).",
      },
      {
        question: "Database có scale out dễ như tầng application không?",
        answer: "Không. Tầng application stateless chỉ cần thêm instance. Database có trạng thái nên scale out nghĩa là replication (đọc), sharding (ghi), kèm bài toán nhất quán và truy vấn xuyên shard. Đó là lý do database thường được scale up trước.",
      },
      {
        question: "Vertical scaling có cần downtime không?",
        answer: "Thường cần restart để đổi loại máy. Với database có replica, có thể nâng cấp replica trước rồi failover, chỉ mất vài giây đến vài chục giây. Một số dịch vụ managed hỗ trợ thay đổi kích thước gần như không gián đoạn.",
      },
    ],
  },
  {
    id: "architecture-middle-24",
    level: "middle",
    section: "Nền tảng",
    topics: ["load-balancing", "l4", "l7"],
    question: "Load balancer L4 và L7 khác nhau thế nào? Các thuật toán phân phối phổ biến là gì?",
    answer: "L4 phân phối ở tầng TCP/UDP theo IP và cổng, nhanh, không đọc nội dung. L7 hiểu HTTP nên định tuyến được theo path, header, cookie, kết thúc TLS, retry và quan sát chi tiết hơn, nhưng tốn tài nguyên hơn. Thuật toán: round robin, least connections, consistent hashing, và weighted.",
    explanation: [
      "Round robin đơn giản nhưng giả định mọi request và mọi backend như nhau. Least connections (hoặc least outstanding requests) thích ứng tốt hơn khi thời gian xử lý chênh lệch nhiều. 'Power of two choices' (chọn ngẫu nhiên 2 backend rồi lấy cái ít tải hơn) cho kết quả gần tối ưu với chi phí thấp.",
      "Consistent hashing theo key (user id) đưa request của cùng một key về cùng một backend. Hữu ích khi backend có cache cục bộ. Nhưng tạo hot spot nếu phân bố key lệch.",
      "Health check là phần quan trọng không kém: loại backend lỗi khỏi pool nhanh, nhưng không nhạy tới mức lắc qua lắc lại. L7 load balancer còn có thể làm outlier detection (tự gỡ backend có tỉ lệ lỗi cao) và connection draining khi deploy.",
    ],
    followUps: [
      {
        question: "Power of two choices hoạt động thế nào và vì sao hiệu quả?",
        answer: "Chọn ngẫu nhiên hai backend rồi gửi tới cái đang có ít request hơn. Chỉ cần thông tin của hai backend mà phân bố gần như tối ưu, tránh dồn tải vào backend 'ít tải nhất' mà mọi load balancer cùng chọn (herd behavior).",
      },
      {
        question: "L7 load balancer kết thúc TLS có ảnh hưởng gì về bảo mật?",
        answer: "Traffic sau load balancer có thể là văn bản rõ trong mạng nội bộ. Với yêu cầu zero trust hay tuân thủ, mã hóa lại tới backend (TLS hay mTLS). Load balancer cũng trở thành nơi giữ chứng chỉ và khóa riêng.",
      },
      {
        question: "Connection draining là gì?",
        answer: "Khi gỡ một backend (deploy, scale down), load balancer ngừng gửi request mới nhưng cho các request đang xử lý hoàn tất trong một khoảng thời gian (deregistration delay), tránh lỗi cho người dùng.",
      },
    ],
  },
  {
    id: "architecture-middle-05",
    level: "middle",
    section: "Nền tảng",
    topics: ["availability", "sla", "nines"],
    question: "Availability 99,9% nói lên điều gì? Vì sao ghép nhiều thành phần nối tiếp làm availability giảm?",
    answer: "99,9% cho phép khoảng 8,8 giờ downtime mỗi năm (khoảng 43 phút mỗi tháng). 99,99% chỉ còn khoảng 52 phút mỗi năm. Với các thành phần nối tiếp (request phải đi qua tất cả), availability tổng là tích của từng thành phần, nên luôn thấp hơn thành phần yếu nhất.",
    explanation: [
      "Ví dụ: API phụ thuộc vào auth (99,9%), DB (99,95%) và payment (99,9%). Tổng xấp xỉ 0,999 × 0,9995 × 0,999 ≈ 99,75%, tức khoảng 22 giờ downtime mỗi năm. Mỗi dependency bắt buộc thêm vào làm giảm availability.",
      "Muốn tăng availability: thêm dự phòng song song (hai bản sao độc lập, mỗi bản 99% thì cùng hỏng chỉ còn 0,01%), biến dependency bắt buộc thành tùy chọn (fallback, giảm chức năng), và giảm thời gian phục hồi (MTTR), thường hiệu quả hơn việc cố tăng thời gian giữa hai lần hỏng (MTBF).",
      "Mỗi số 9 thêm vào có chi phí tăng theo cấp số nhân: multi-AZ, multi-region, quy trình on-call, tự động hóa. Hãy chọn mục tiêu dựa trên nhu cầu thật của người dùng và nghiệp vụ, không phải theo thói quen.",
    ],
    followUps: [
      {
        question: "MTTR và MTBF là gì, cải thiện cái nào hiệu quả hơn?",
        answer: "MTBF là thời gian trung bình giữa hai lần hỏng, MTTR là thời gian trung bình để khôi phục. Availability xấp xỉ MTBF / (MTBF + MTTR). Giảm MTTR (phát hiện nhanh, rollback tự động, runbook) thường rẻ và hiệu quả hơn cố gắng không bao giờ hỏng.",
      },
      {
        question: "Availability đo theo thời gian và theo request khác nhau thế nào?",
        answer: "Theo thời gian: phần trăm số phút hệ thống hoạt động. Theo request: phần trăm request thành công. Cách sau phản ánh trải nghiệm tốt hơn, vì sự cố lúc 3 giờ sáng ít ảnh hưởng hơn sự cố giờ cao điểm, và lỗi một phần (5% request) vẫn được tính.",
      },
      {
        question: "Dependency tùy chọn ảnh hưởng availability thế nào nếu có fallback?",
        answer: "Nếu có fallback tốt (ẩn phần gợi ý khi service gợi ý lỗi), dependency đó không còn nằm trong chuỗi nối tiếp của chức năng chính, nên không kéo availability tổng xuống. Đây là cách hiệu quả để tăng availability mà không cần mỗi thành phần đều hoàn hảo.",
      },
    ],
  },
  {
    id: "architecture-middle-25",
    level: "middle",
    section: "Nền tảng",
    topics: ["estimation", "capacity", "latency"],
    question: "Ước lượng nhanh (back-of-the-envelope) cho một hệ thống được làm thế nào? Cần nhớ những con số nào?",
    answer: "Từ số người dùng và hành vi suy ra QPS trung bình và lúc cao điểm, dung lượng lưu trữ mỗi ngày và mỗi năm, và băng thông. So với khả năng của từng thành phần để biết cần bao nhiêu máy và đâu là nút cổ chai. Cần nhớ thang độ trễ: RAM khoảng 100ns, SSD khoảng 100µs, mạng trong datacenter khoảng 0,5ms, liên lục địa khoảng 150ms.",
    explanation: [
      "Ví dụ: 10 triệu DAU, mỗi người 20 request một ngày, thì 200 triệu request mỗi ngày, chia cho 86.400 giây được khoảng 2.300 QPS trung bình. Cao điểm gấp 3–5 lần, khoảng 10.000 QPS. Nếu mỗi request ghi 1KB thì 200GB mỗi ngày, khoảng 73TB mỗi năm, chưa tính replication và index.",
      "Mục đích không phải là con số chính xác mà là xác định cấp độ (order of magnitude): 100 QPS thì một máy chủ cũng chạy được, còn 1 triệu QPS thì kiến trúc phải khác hẳn. Ước lượng giúp loại bỏ sớm các thiết kế thừa hoặc thiếu.",
      "Các con số tham khảo hữu ích: một instance PostgreSQL tốt xử lý vài nghìn tới vài chục nghìn query đơn giản mỗi giây. Redis khoảng 100.000 thao tác mỗi giây mỗi core. Một ngày có khoảng 10⁵ giây. Luôn nêu rõ giả định để người nghe điều chỉnh được.",
    ],
    followUps: [
      {
        question: "Tính peak QPS từ trung bình thế nào?",
        answer: "Nhân trung bình với hệ số cao điểm (thường 2 tới 5 lần, có khi cao hơn nhiều với sự kiện hay flash sale). Tốt nhất dựa trên dữ liệu lịch sử của chính hệ thống, và thiết kế cho peak chứ không cho trung bình.",
      },
      {
        question: "Ước lượng dung lượng lưu trữ cần tính những gì ngoài dữ liệu thô?",
        answer: "Hệ số replication (thường 3), index (có thể bằng 30 tới 100% dữ liệu), overhead của định dạng lưu trữ, backup, và dự phòng tăng trưởng. Dữ liệu thô 10TB có thể cần 40TB trở lên dung lượng thực tế.",
      },
      {
        question: "Vì sao nên nói rõ giả định khi ước lượng trong phỏng vấn?",
        answer: "Người phỏng vấn đánh giá cách suy luận chứ không phải con số chính xác. Nêu giả định cho phép họ điều chỉnh ('giả sử mỗi người đăng 2 bài mỗi ngày') và thấy bạn biết đâu là biến số quan trọng.",
      },
    ],
  },
  {
    id: "architecture-middle-15",
    level: "middle",
    section: "Nền tảng",
    topics: ["monolith", "microservices"],
    question: "Khi nào monolith là lựa chọn tốt hơn microservices?",
    answer: "Khi đội ngũ còn nhỏ, domain chưa ổn định (ranh giới còn thay đổi), sản phẩm cần đi nhanh, và chưa có năng lực vận hành hệ phân tán (CI/CD cho nhiều service, observability, on-call). Một modular monolith có ranh giới module rõ ràng thường là điểm khởi đầu tốt nhất.",
    explanation: [
      "Microservices giải quyết bài toán tổ chức: nhiều team deploy độc lập, scale từng phần khác nhau, cô lập lỗi. Cái giá là lời gọi mạng thay cho lời gọi hàm, distributed transaction, nhất quán cuối cùng, debug xuyên service, và chi phí hạ tầng cùng vận hành nhân lên.",
      "Tách service quá sớm khi chưa hiểu domain thường cắt sai ranh giới. Mỗi tính năng phải sửa 4 service và deploy theo thứ tự, gọi là 'distributed monolith', mang mọi nhược điểm của cả hai mô hình.",
      "Tín hiệu nên tách: một module có yêu cầu scale hay công nghệ rất khác (xử lý video, ML), các team bị chặn nhau khi release, hoặc một phần cần cô lập lỗi hay bảo mật nghiêm ngặt (thanh toán). Tách dần theo kiểu strangler fig, mỗi lần một module.",
    ],
    followUps: [
      {
        question: "Strangler fig là gì?",
        answer: "Cách tách dần một hệ thống cũ: đặt lớp định tuyến phía trước, xây chức năng mới bên cạnh, chuyển dần traffic từng phần sang, cho tới khi hệ thống cũ không còn được dùng và có thể gỡ bỏ. Tránh rủi ro của việc viết lại toàn bộ.",
      },
      {
        question: "Modular monolith có những lợi ích nào của microservices?",
        answer: "Ranh giới rõ ràng giữa các module, sở hữu dữ liệu riêng, team làm việc tương đối độc lập trong module của mình, và dễ tách thành service khi cần. Không có chi phí mạng, giao dịch phân tán và vận hành nhiều service.",
      },
      {
        question: "Chi phí vận hành của mỗi service gồm những gì?",
        answer: "Pipeline CI/CD, cấu hình triển khai, giám sát và cảnh báo, on-call, cập nhật dependency và bản vá bảo mật, tài liệu, quản lý phiên bản API. Nhân lên với số service, đây là phần chi phí hay bị đánh giá thấp nhất.",
      },
    ],
  },
  {
    id: "architecture-senior-15",
    level: "senior",
    section: "Nền tảng",
    topics: ["system-design", "interview", "requirements"],
    question: "Một câu trả lời system design ở mức senior nên bắt đầu và triển khai như thế nào?",
    answer: "Bắt đầu bằng làm rõ yêu cầu: chức năng chính, quy mô (người dùng, QPS, dữ liệu), yêu cầu phi chức năng (latency, availability, nhất quán), và ràng buộc. Sau đó ước lượng, vẽ thiết kế tổng thể đơn giản, rồi đào sâu vào các phần khó nhất với trade-off rõ ràng và các failure mode.",
    explanation: [
      "Nhảy ngay vào 'dùng Kafka, Redis, Kubernetes' trước khi biết hệ thống phục vụ 100 hay 100 triệu người dùng là dấu hiệu tiêu cực. Câu hỏi làm rõ như 'đọc nhiều hay ghi nhiều?', 'có chấp nhận dữ liệu trễ vài giây không?' quyết định toàn bộ kiến trúc.",
      "Khi đào sâu, chọn đúng phần khó của bài toán: với feed là fan-out khi ghi hay khi đọc, với thanh toán là idempotency và đối soát, với chat là kết nối realtime và thứ tự tin nhắn. Mỗi quyết định nêu rõ phương án thay thế, vì sao chọn, và cái giá phải trả.",
      "Senior còn thể hiện qua tư duy vận hành: hệ thống hỏng thế nào (dependency chết, hot key, region sập), phát hiện bằng metric gì, triển khai và migrate ra sao, và chi phí. Một thiết kế đơn giản, có lộ trình phát triển rõ ràng, tốt hơn một thiết kế 'hoàn hảo' quá phức tạp.",
    ],
    followUps: [
      {
        question: "Phân bổ thời gian trong một buổi system design 45 phút thế nào?",
        answer: "Khoảng 5 tới 8 phút làm rõ yêu cầu và ước lượng, 10 phút thiết kế tổng thể với các thành phần chính và luồng dữ liệu, 20 phút đào sâu vào 2 tới 3 phần khó nhất, và phần còn lại cho failure mode, mở rộng, và câu hỏi của người phỏng vấn.",
      },
      {
        question: "Khi người phỏng vấn thách thức một lựa chọn của bạn, nên phản ứng thế nào?",
        answer: "Coi đó là cơ hội thảo luận trade-off: giải thích lý do, thừa nhận nhược điểm, và cân nhắc phương án họ gợi ý. Thay đổi quyết định khi có lý do tốt cũng là điểm cộng. Bảo vệ một cách cứng nhắc thì không.",
      },
      {
        question: "Nên vẽ gì trên bảng?",
        answer: "Các thành phần chính (client, load balancer, service, database, cache, queue), luồng của request quan trọng nhất (đọc và ghi), và mô hình dữ liệu cho phần cốt lõi. Giữ sơ đồ gọn và cập nhật khi thiết kế thay đổi.",
      },
    ],
  },

  // ---------- 2. Caching ----------
  {
    id: "architecture-middle-02",
    level: "middle",
    section: "Caching",
    topics: ["cache", "cache-aside"],
    question: "Cache-aside hoạt động thế nào và có những rủi ro gì? So sánh với write-through và write-behind, và chọn TTL cho từng loại dữ liệu ra sao?",
    answer: "Khi đọc: tìm trong cache trước. Miss thì đọc DB, ghi vào cache kèm TTL, rồi trả về. Khi ghi: cập nhật DB rồi xóa (invalidate) key trong cache. Rủi ro: dữ liệu cũ trong khoảng TTL hoặc khi xóa thất bại, race condition giữa đọc và ghi, và stampede khi key nóng hết hạn.",
    explanation: [
      "Nên xóa key thay vì cập nhật giá trị mới vào cache khi ghi. Hai lượt ghi đồng thời cập nhật cache theo thứ tự ngược với thứ tự trong DB sẽ để lại giá trị sai trong cache vĩnh viễn (tới khi hết TTL).",
      "Race còn sót lại: request A miss, đọc DB (giá trị cũ). B cập nhật DB rồi xóa cache. A ghi giá trị cũ vào cache. Giảm thiểu bằng TTL hợp lý (giới hạn thời gian sai), xóa trễ thêm một lần (delayed double delete), hoặc ghi kèm version và chỉ chấp nhận version mới hơn.",
      "Cache-aside để ứng dụng chủ động quyết định và chịu được khi cache sập (vẫn đọc được từ DB, chỉ chậm hơn). Nhưng phải đảm bảo DB chịu được tải khi cache trống, ví dụ sau khi restart Redis. Hãy có cơ chế làm ấm cache hoặc giới hạn tốc độ đọc DB.",
      "Write-through ghi vào cache và DB đồng bộ: cache luôn mới nhưng ghi chậm hơn, hợp khi dữ liệu vừa ghi được đọc ngay. Write-behind ghi cache trước rồi đẩy xuống DB bất đồng bộ: ghi rất nhanh nhưng mất dữ liệu khi cache sập, chỉ hợp với dữ liệu chịu mất mát hay gộp được (counter, analytics). TTL là chốt an toàn cho mọi chiến lược: thông tin sản phẩm vài phút, giá hay tồn kho hiển thị vài giây. Thêm jitter để các key không cùng hết hạn một lúc.",
    ],
    followUps: [
      {
        question: "Vì sao nên xóa key thay vì cập nhật cache khi ghi?",
        answer: "Hai lượt ghi đồng thời có thể cập nhật cache theo thứ tự ngược với thứ tự trong DB, để lại giá trị sai tới khi hết TTL. Xóa key thì lần đọc sau luôn nạp lại từ DB.",
      },
      {
        question: "Delayed double delete là gì?",
        answer: "Xóa cache, ghi DB, rồi sau một khoảng ngắn (vài trăm mili giây) xóa cache thêm lần nữa, để loại bỏ giá trị cũ có thể đã được một request đọc chen vào ghi lại cache trong lúc cập nhật.",
      },
      {
        question: "Cache trống sau khi restart Redis ảnh hưởng gì?",
        answer: "Toàn bộ tải đổ xuống DB cùng lúc (cold start). Cần đảm bảo DB chịu được một mức tải không có cache, giới hạn tốc độ nạp cache, hay làm ấm cache với các key nóng trước khi nhận traffic đầy đủ.",
      },
    ],
  },
  {
    id: "architecture-middle-03",
    level: "middle",
    section: "Caching",
    topics: ["cache", "stampede", "thundering-herd"],
    question: "Cache stampede (thundering herd) là gì và phòng tránh thế nào?",
    answer: "Khi một key nóng hết hạn hoặc bị xóa, hàng nghìn request cùng miss và cùng lao vào DB để tính lại một giá trị, có thể làm sập DB. Phòng tránh: chỉ cho một request tính lại (lock hoặc request coalescing), trả giá trị cũ trong lúc làm mới (stale-while-revalidate), làm mới sớm theo xác suất, và thêm jitter cho TTL.",
    explanation: [
      "Request coalescing (singleflight trong Go): trong một process, mọi request cho cùng một key chờ chung kết quả của một lần tính. Giữa nhiều instance thì dùng lock phân tán ngắn hạn (SET key NX PX), và các request khác chờ hoặc trả giá trị cũ.",
      "Stale-while-revalidate: lưu giá trị kèm thời điểm 'nên làm mới' sớm hơn thời điểm hết hạn thật. Sau mốc đó, request vẫn nhận giá trị cũ ngay lập tức, trong khi một tác vụ nền làm mới. Người dùng không bao giờ phải chờ DB.",
      "Probabilistic early expiration (XFetch): càng gần hết hạn thì xác suất một request tự làm mới càng tăng, nên việc làm mới được rải ra tự nhiên. Với key cực nóng như trang chủ, có thể làm mới chủ động theo lịch và không để nó hết hạn.",
    ],
    followUps: [
      {
        question: "singleflight trong Go hoạt động thế nào?",
        answer: "Gộp các lời gọi đồng thời cùng một key: chỉ lời gọi đầu tiên thực sự chạy hàm nạp dữ liệu, các lời gọi khác chờ và nhận chung kết quả. Giảm số lần truy vấn DB từ hàng nghìn xuống một trong mỗi process.",
      },
      {
        question: "Cache avalanche khác stampede thế nào?",
        answer: "Stampede là một key nóng hết hạn. Avalanche là rất nhiều key cùng hết hạn một lúc (do đặt cùng TTL khi nạp hàng loạt) hay cache sập hoàn toàn. Phòng bằng jitter TTL, nhiều tầng cache, và giới hạn tải xuống DB.",
      },
      {
        question: "Stale-while-revalidate có rủi ro gì?",
        answer: "Người dùng có thể thấy dữ liệu cũ trong thời gian làm mới. Không hợp với dữ liệu cần chính xác (số dư, quyền truy cập). Cần giới hạn độ cũ tối đa: quá hạn đó thì bắt buộc chờ dữ liệu mới.",
      },
    ],
  },
  {
    id: "architecture-middle-18",
    level: "middle",
    section: "Caching",
    topics: ["cdn", "edge", "performance"],
    question: "CDN phù hợp nhất với loại nội dung nào? Những gì cần cẩn thận khi cache ở CDN?",
    answer: "Phù hợp nhất với nội dung tĩnh hoặc ít thay đổi và giống nhau cho mọi người: ảnh, video, JS, CSS, file tải về, và trang công khai. CDN giảm latency nhờ phục vụ từ điểm gần người dùng và giảm tải cho origin. Cần cẩn thận với nội dung cá nhân hóa, cache key, và cách invalidate.",
    explanation: [
      "Asset tĩnh nên có tên chứa hash nội dung (app.3f9a.js) và Cache-Control: max-age dài cùng immutable. Khi deploy, tên file đổi nên không cần purge. HTML thì để TTL ngắn hoặc no-cache cùng ETag để luôn tham chiếu đúng phiên bản asset.",
      "Rủi ro nghiêm trọng là cache nhầm response cá nhân hóa (có cookie hay Authorization) rồi phục vụ cho người khác, gây lộ dữ liệu. Phải đặt Cache-Control: private hoặc no-store cho response như vậy, và cấu hình rõ những header, cookie nào nằm trong cache key.",
      "CDN còn đóng vai lớp bảo vệ: hấp thụ DDoS, WAF, rate limit ở edge. Với API động, có thể cache ngắn (vài giây) các endpoint công khai có lưu lượng lớn. Ngay cả 1 giây cache cũng giảm tải cho origin hàng trăm lần lúc cao điểm.",
    ],
    followUps: [
      {
        question: "Vary header quan trọng thế nào với CDN?",
        answer: "Vary cho cache biết header nào làm thay đổi nội dung response (Accept-Encoding, Accept-Language). Thiếu Vary thì người dùng có thể nhận phiên bản sai. Vary theo header có quá nhiều giá trị (User-Agent, Cookie) làm cache gần như vô dụng.",
      },
      {
        question: "Purge CDN khi nội dung thay đổi có vấn đề gì?",
        answer: "Purge mất thời gian lan truyền tới mọi điểm edge, có giới hạn tần suất, và purge nhầm phạm vi rộng làm tải dội về origin. Tên file theo hash nội dung tránh hẳn việc phải purge cho asset tĩnh.",
      },
      {
        question: "Origin shield là gì?",
        answer: "Một tầng cache trung gian giữa các edge và origin. Mọi edge hỏi shield thay vì hỏi origin, nên khi cache miss đồng loạt ở nhiều edge, origin chỉ nhận một request thay vì hàng trăm.",
      },
    ],
  },
  {
    id: "architecture-senior-06",
    level: "senior",
    section: "Caching",
    topics: ["cache", "invalidation", "consistency"],
    question: "Thiết kế cache invalidation cho dữ liệu thay đổi thường xuyên như thế nào?",
    answer: "Kết hợp nhiều lớp: xóa key chủ động ngay sau khi ghi DB thành công, phát sự kiện thay đổi (qua outbox hoặc CDC) để mọi instance và mọi cache liên quan cùng xóa, TTL ngắn làm lưới an toàn, và version hoặc timestamp để không ghi đè giá trị mới bằng giá trị cũ.",
    explanation: [
      "Khó nhất là biết dữ liệu nào phụ thuộc vào thay đổi nào. Đổi tên một sản phẩm thì phải xóa trang chi tiết, danh sách danh mục, kết quả tìm kiếm, và giỏ hàng có chứa sản phẩm đó. Hãy duy trì một mapping từ entity tới các cache key, hoặc dùng tag hay namespace (đổi version của namespace thì vô hiệu hóa cả nhóm).",
      "Xóa trong code ngay sau commit có thể bị sót khi crash hoặc khi có nhiều đường ghi (admin tool, migration). CDC đọc từ log của DB bắt được mọi thay đổi bất kể nguồn, nên đáng tin hơn, đổi lại phải chấp nhận độ trễ vài trăm mili giây.",
      "Cache cục bộ trong process (L1) cộng với Redis (L2) cần cơ chế phát tán invalidation tới mọi instance, dùng pub/sub hoặc TTL L1 rất ngắn. Hãy đo tỉ lệ dữ liệu cũ (so mẫu ngẫu nhiên giữa cache và DB) để biết chiến lược có thực sự hiệu quả không.",
    ],
    followUps: [
      {
        question: "Cache theo tag hay namespace hoạt động thế nào?",
        answer: "Mỗi key gắn với một hay nhiều tag, hoặc key chứa số phiên bản của namespace (product:v17:42). Vô hiệu hóa cả nhóm bằng cách tăng phiên bản namespace, các key cũ tự hết hạn theo TTL mà không cần xóa từng key.",
      },
      {
        question: "Invalidation qua CDC có ưu điểm gì so với xóa trong code?",
        answer: "Bắt được mọi thay đổi bất kể nguồn (admin tool, migration, service khác ghi trực tiếp), không bị bỏ sót khi process crash sau khi commit. Đổi lại có độ trễ vài trăm mili giây và thêm một thành phần cần vận hành.",
      },
      {
        question: "Đo độ cũ của cache thế nào?",
        answer: "Lấy mẫu ngẫu nhiên các key, so sánh giá trị trong cache với DB, ghi metric tỉ lệ lệch và độ cũ. Giúp biết chiến lược invalidation có thực sự hiệu quả không và điều chỉnh TTL.",
      },
    ],
  },
  {
    id: "architecture-senior-23",
    level: "senior",
    section: "Caching",
    topics: ["cache", "hot-key", "redis"],
    question: "Một hot key trong Redis (như sản phẩm flash sale) làm một node quá tải. Xử lý thế nào?",
    answer: "Cache cục bộ trong process với TTL ngắn để hấp thụ phần lớn lượt đọc. Nhân bản key thành nhiều bản (key#1..key#N) rải trên nhiều node rồi đọc ngẫu nhiên một bản. Dùng read replica của Redis cho key đó. Và phát hiện hot key sớm bằng giám sát.",
    explanation: [
      "Redis Cluster đặt mỗi key vào đúng một slot trên một node. Thêm node không giúp được, vì toàn bộ 200.000 request mỗi giây cho key đó vẫn dồn vào một node đơn luồng. CPU của node đạt 100% và các key khác cùng node cũng bị chậm theo.",
      "Local cache 1–5 giây trên mỗi instance ứng dụng: 100 instance thì Redis chỉ nhận khoảng 100 request mỗi giây cho key đó, thay vì 200.000. Đổi lại phải chấp nhận dữ liệu trễ vài giây, thường hoàn toàn ổn với nội dung hiển thị.",
      "Phát hiện: redis-cli --hotkeys (khi dùng LFU), giám sát CPU từng node, và lấy mẫu key ở phía client. Tốt nhất là dự đoán trước: sự kiện flash sale đã biết lịch thì làm ấm và nhân bản key trước khi mở bán.",
    ],
    followUps: [
      {
        question: "Nhân bản hot key thành nhiều bản có vấn đề gì khi cập nhật?",
        answer: "Phải cập nhật hay xóa mọi bản sao, và trong lúc cập nhật các bản có thể tạm thời khác nhau. Chấp nhận được với dữ liệu hiển thị. Với dữ liệu cần nhất quán (tồn kho), dùng cơ chế khác như giữ chỗ phân tán.",
      },
      {
        question: "Phát hiện hot key trước khi nó gây sự cố thế nào?",
        answer: "Lấy mẫu key được truy cập ở phía client hay proxy, theo dõi CPU và lượng request từng node của cluster (một node cao bất thường), và với sự kiện biết trước thì chủ động xác định key sẽ nóng.",
      },
      {
        question: "Local cache trên nhiều instance gây ra vấn đề nhất quán gì?",
        answer: "Các instance có thể giữ giá trị khác nhau trong thời gian TTL, nên hai request liên tiếp của cùng người dùng có thể thấy dữ liệu khác nhau. Giữ TTL ngắn, hay phát tín hiệu invalidation qua pub/sub tới mọi instance.",
      },
    ],
  },

  // ---------- 3. Dữ liệu & nhất quán ----------
  {
    id: "architecture-middle-06",
    level: "middle",
    section: "Dữ liệu & nhất quán",
    topics: ["replication", "primary-replica"],
    question: "Mô hình primary-replica mang lại gì và đánh đổi những gì?",
    answer: "Mang lại khả năng mở rộng đọc (chia query đọc sang replica), dự phòng (promote replica khi primary hỏng), và nơi chạy báo cáo hay backup mà không ảnh hưởng primary. Đánh đổi: replica trễ so với primary (replication lag), ghi vẫn chỉ ở một nơi, và failover có thể mất dữ liệu hoặc gây split-brain nếu không cẩn thận.",
    explanation: [
      "Replication bất đồng bộ (mặc định phổ biến) nhanh nhưng primary chết có thể mất các giao dịch chưa kịp sang replica. Replication đồng bộ đảm bảo không mất (RPO = 0) nhưng mỗi lần ghi phải chờ replica xác nhận, latency tăng, và replica chậm làm primary chậm theo.",
      "Read-your-writes bị phá vỡ khi đọc từ replica ngay sau khi ghi. Ứng dụng phải biết lúc nào cần đọc từ primary. Hệ quả này thường bị đánh giá thấp khi thêm replica vào hệ thống đang chạy.",
      "Failover tự động cần cơ chế đồng thuận (Patroni cùng etcd, hoặc dịch vụ managed) để tránh hai node cùng nghĩ mình là primary. Hãy diễn tập failover định kỳ, và đo thời gian ứng dụng kết nối lại được (DNS TTL, connection pool).",
    ],
    followUps: [
      {
        question: "Replication đồng bộ và bán đồng bộ khác nhau thế nào?",
        answer: "Đồng bộ chờ mọi replica (hay một số replica chỉ định) xác nhận trước khi commit, không mất dữ liệu nhưng chậm và nhạy với replica chậm. Bán đồng bộ (semi-sync của MySQL) chờ ít nhất một replica nhận được log, cân bằng giữa độ bền và latency.",
      },
      {
        question: "Split-brain là gì và phòng tránh thế nào?",
        answer: "Hai node cùng nghĩ mình là primary và cùng nhận ghi, dữ liệu phân nhánh không thể gộp. Phòng bằng cơ chế đồng thuận có đa số (etcd, ZooKeeper, Raft), fencing (cắt quyền ghi của primary cũ), và quorum khi bầu.",
      },
      {
        question: "Failover tự động mất bao lâu và ứng dụng cần làm gì?",
        answer: "Phát hiện lỗi, bầu primary mới và cập nhật endpoint thường mất vài giây tới vài chục giây. Ứng dụng phải chịu được lỗi trong khoảng đó (retry có giới hạn), connection pool phải làm mới kết nối, và DNS TTL phải ngắn.",
      },
    ],
  },
  {
    id: "architecture-middle-13",
    level: "middle",
    section: "Dữ liệu & nhất quán",
    topics: ["eventual-consistency", "product", "ux"],
    question: "Eventual consistency đòi hỏi những thay đổi gì ở phía sản phẩm và giao diện?",
    answer: "Sản phẩm phải chấp nhận và thiết kế cho trạng thái 'đang xử lý': hiển thị trạng thái trung gian (đơn đang được xác nhận), cập nhật lạc quan trên UI (optimistic update), thông báo khi hoàn tất, và có cách giải quyết khi kết quả cuối khác với dự kiến (hoàn tiền, xin lỗi, bù trừ).",
    explanation: [
      "Ví dụ: sau khi đặt hàng, người dùng chuyển sang 'Đơn của tôi' mà chưa thấy đơn vì read model chưa cập nhật. Nếu UI không xử lý, họ nghĩ đơn bị mất và đặt lại, gây trùng đơn. Giải pháp: chuyển hướng tới trang chi tiết đơn đọc từ nguồn chính, hoặc tạm chèn đơn vừa tạo vào danh sách ở phía client.",
      "Cần thống nhất với product owner về độ trễ chấp nhận được ('số dư hiển thị có thể trễ tới 5 giây') và những màn hình bắt buộc nhất quán mạnh (thanh toán, phân quyền). Đây là quyết định sản phẩm chứ không thuần túy kỹ thuật.",
      "Thiết kế thao tác bù trừ (compensation) thay vì giả định mọi thứ luôn thành công: giữ chỗ rồi xác nhận sau, hủy và hoàn tiền khi hết hàng. Nhiều nghiệp vụ ngoài đời thực vốn đã hoạt động theo kiểu nhất quán cuối cùng như vậy, ví dụ ngân hàng hay hãng hàng không overbooking.",
    ],
    followUps: [
      {
        question: "Optimistic UI update là gì?",
        answer: "Giao diện cập nhật ngay như thể thao tác đã thành công, gửi request ở nền, và hoàn tác kèm thông báo nếu server báo lỗi. Tạo cảm giác nhanh, phù hợp với thao tác ít khi thất bại (like, đánh dấu đã đọc).",
      },
      {
        question: "Read-your-writes có thể đảm bảo thế nào trong hệ nhất quán cuối cùng?",
        answer: "Đọc từ nguồn chính trong một thời gian ngắn sau khi người dùng ghi, theo dõi version hay LSN của lần ghi và chỉ đọc từ bản sao đã bắt kịp, hay trả lại ngay dữ liệu vừa ghi trong response để client dùng.",
      },
      {
        question: "Ví dụ nghiệp vụ nào vốn đã nhất quán cuối cùng?",
        answer: "Chuyển khoản liên ngân hàng (trạng thái đang xử lý), hãng hàng không bán vượt số ghế (overbooking rồi bù trừ), kho hàng thực tế lệch với hệ thống và đối soát định kỳ. Nghiệp vụ đã có quy trình xử lý ngoại lệ từ trước khi có máy tính.",
      },
    ],
  },
  {
    id: "architecture-middle-19",
    level: "middle",
    section: "Dữ liệu & nhất quán",
    topics: ["search", "indexing", "elasticsearch"],
    question: "Vì sao search index (Elasticsearch, OpenSearch) thường chỉ nhất quán cuối cùng với DB chính? Đồng bộ thế nào?",
    answer: "Search index là một hệ thống riêng, được cập nhật sau khi DB đã commit, qua sự kiện, CDC, hay job đồng bộ. Bản thân Elasticsearch cũng chỉ hiển thị dữ liệu mới sau chu kỳ refresh (mặc định khoảng 1 giây). Không thể cập nhật nguyên tử cùng lúc hai hệ thống mà không có distributed transaction.",
    explanation: [
      "Ghi kép từ application (ghi DB rồi ghi ES) dễ lệch: ES lỗi, timeout, hay crash ở giữa. Cách đáng tin cậy: outbox hoặc CDC đẩy thay đổi vào queue, indexer consume và upsert theo id cùng version để thứ tự sai không ghi đè dữ liệu mới bằng cũ.",
      "Luôn coi DB là nguồn sự thật. Search chỉ trả về danh sách id và thông tin để hiển thị. Với các thao tác quan trọng (mở chi tiết, thêm vào giỏ hàng) thì đọc lại từ DB để có giá trị chính xác, như giá và tồn kho.",
      "Cần có công cụ reindex toàn bộ từ DB (index mới, đổi alias khi xong) để sửa lệch, thay đổi mapping, hay khôi phục sau sự cố. Theo dõi độ trễ đồng bộ và chạy đối soát định kỳ trên một mẫu dữ liệu.",
    ],
    followUps: [
      {
        question: "Reindex toàn bộ mà không downtime thế nào?",
        answer: "Tạo index mới với mapping mới, nạp dữ liệu từ DB, đồng thời ghi các thay đổi mới vào cả hai index (hay phát lại từ một mốc), khi bắt kịp thì chuyển alias sang index mới, rồi xóa index cũ.",
      },
      {
        question: "refresh_interval của Elasticsearch ảnh hưởng gì?",
        answer: "Dữ liệu mới chỉ tìm kiếm được sau lần refresh (mặc định 1 giây). Tăng lên khi nạp hàng loạt để tăng tốc độ ghi. Muốn thấy ngay sau khi ghi thì dùng refresh=wait_for cho thao tác đó, nhưng không nên dùng cho mọi lần ghi.",
      },
      {
        question: "Vì sao không nên dùng Elasticsearch làm nguồn sự thật?",
        answer: "Không có transaction đa tài liệu, có thể mất dữ liệu đã ghi gần đây khi sự cố, thay đổi mapping thường cần reindex, và cơ chế nhất quán yếu hơn database. Nó là index phục vụ tìm kiếm, dữ liệu gốc nên nằm ở DB.",
      },
    ],
  },
  {
    id: "architecture-senior-01",
    level: "senior",
    section: "Dữ liệu & nhất quán",
    topics: ["cap", "pacelc", "distributed-systems"],
    question: "Định lý CAP nên được áp dụng trong thiết kế thực tế như thế nào? PACELC bổ sung điều gì?",
    answer: "CAP nói rằng khi có network partition (P), hệ thống phải chọn giữa nhất quán (C, từ chối hoặc chặn request) và sẵn sàng (A, phục vụ với dữ liệu có thể cũ). Partition là không tránh được, nên lựa chọn thật sự là C hay A khi sự cố xảy ra. PACELC bổ sung: kể cả khi không có partition (Else), vẫn phải đánh đổi giữa latency (L) và nhất quán (C).",
    explanation: [
      "'Chọn 2 trong 3' là cách hiểu sai phổ biến. Không có hệ phân tán nào 'bỏ' được P. Hơn nữa, lựa chọn có thể khác nhau theo từng thao tác trong cùng một hệ thống: thanh toán chọn C (thà lỗi còn hơn trừ tiền sai), giỏ hàng hay lượt like chọn A (luôn cho thêm vào, gộp lại sau).",
      "PACELC giải thích các lựa chọn hằng ngày: replication đồng bộ (EC, nhất quán nhưng chậm hơn) hay bất đồng bộ (EL, nhanh nhưng replica có thể cũ). Phần lớn thời gian hệ thống không gặp partition, nên đánh đổi L/C mới là thứ ảnh hưởng tới người dùng nhiều nhất.",
      "Trong thiết kế, hãy nêu cụ thể cho từng loại dữ liệu: mức nhất quán cần có (strong, read-your-writes, monotonic reads, eventual), hệ thống hành xử thế nào khi mất kết nối tới một vùng, và độ trễ chấp nhận được. Các thuật ngữ cụ thể như vậy có giá trị hơn việc gắn nhãn CP hay AP chung chung.",
    ],
    followUps: [
      {
        question: "Linearizability khác serializability thế nào?",
        answer: "Linearizability là đảm bảo trên từng đối tượng: mọi thao tác như xảy ra tức thời tại một điểm, và đọc luôn thấy lần ghi mới nhất. Serializability là đảm bảo trên transaction nhiều đối tượng: kết quả như khi chạy tuần tự theo một thứ tự nào đó. Strict serializability là kết hợp cả hai.",
      },
      {
        question: "Một hệ thống CP khi xảy ra partition hành xử thế nào?",
        answer: "Phía thiểu số (không có đa số node) từ chối ghi hay cả đọc để không trả dữ liệu cũ hay mâu thuẫn. Ví dụ etcd hay ZooKeeper: node không liên lạc được với đa số sẽ không phục vụ ghi.",
      },
      {
        question: "Network partition có thường xảy ra không?",
        answer: "Thường hơn người ta nghĩ: lỗi switch, cấu hình firewall sai, GC pause dài khiến node bị coi là mất, sự cố giữa các availability zone. Hệ thống phân tán phải được thiết kế với giả định partition sẽ xảy ra.",
      },
    ],
  },
  {
    id: "architecture-senior-05",
    level: "senior",
    section: "Dữ liệu & nhất quán",
    topics: ["sharding", "consistent-hashing", "rebalancing"],
    question: "Consistent hashing giúp gì và không giúp gì?",
    answer: "Nó giúp khi thêm hoặc bớt node: chỉ khoảng 1/N key phải di chuyển, thay vì gần như toàn bộ như với hash(key) % N. Virtual node giúp phân phối đều hơn. Nó không giải quyết được hot key, không tự di chuyển dữ liệu hay đảm bảo nhất quán trong lúc rebalance, và không phù hợp với truy vấn theo khoảng.",
    explanation: [
      "Với hash % N, đổi N từ 10 lên 11 làm khoảng 90% key đổi node. Cache gần như bị xóa sạch hoặc phải di chuyển gần toàn bộ dữ liệu. Consistent hashing đặt node và key trên một vòng, mỗi key thuộc node đầu tiên theo chiều kim đồng hồ, nên thêm node chỉ lấy một đoạn của vòng.",
      "Không có virtual node, mỗi node vật lý chiếm một đoạn ngẫu nhiên có độ dài chênh lệch lớn, nên tải lệch. Mỗi node vật lý nên có hàng trăm điểm ảo trên vòng. Điều này cũng cho phép gán trọng số cho node mạnh hơn.",
      "Một key cực nóng vẫn nằm trên đúng một node, và consistent hashing không giúp gì. Việc di chuyển dữ liệu thực tế (copy, đồng bộ phần thay đổi trong lúc copy, chuyển quyền sở hữu) là bài toán vận hành riêng. Nhiều hệ thống hiện đại dùng nhiều partition cố định (Kafka, Redis Cluster với 16384 slot) rồi gán partition cho node, vì đơn giản và dễ kiểm soát hơn.",
    ],
    followUps: [
      {
        question: "Rendezvous hashing là gì?",
        answer: "Mỗi key tính điểm với từng node (hash của key cộng node) và chọn node có điểm cao nhất. Cũng chỉ di chuyển khoảng 1/N key khi thêm hay bớt node, không cần vòng và virtual node, nhưng chi phí tính tỉ lệ với số node.",
      },
      {
        question: "Redis Cluster dùng consistent hashing không?",
        answer: "Không trực tiếp: nó chia keyspace thành 16.384 slot cố định (CRC16 của key mod 16384) rồi gán slot cho node. Resharding là di chuyển slot giữa các node, dễ kiểm soát hơn vòng băm.",
      },
      {
        question: "Consistent hashing dùng ở đâu trong thực tế?",
        answer: "Phân phối key trong cache phân tán (client memcached), định tuyến request tới cùng backend để tận dụng cache cục bộ, phân vùng dữ liệu trong Cassandra và DynamoDB, và load balancer cần session affinity mà vẫn chịu được thay đổi số backend.",
      },
    ],
  },
  {
    id: "architecture-senior-17",
    level: "senior",
    section: "Dữ liệu & nhất quán",
    topics: ["distributed-systems", "time", "clock-skew"],
    question: "Clock skew (lệch đồng hồ giữa các máy) ảnh hưởng tới hệ phân tán như thế nào?",
    answer: "Đồng hồ của các máy không bao giờ đồng bộ tuyệt đối. NTP vẫn để lại sai lệch vài mili giây tới hàng trăm mili giây, và đồng hồ có thể nhảy lùi. Dùng timestamp từ nhiều máy để sắp xếp sự kiện, chọn 'bản ghi mới nhất' (last-write-wins), hay tính lease và TTL có thể cho kết quả sai.",
    explanation: [
      "Last-write-wins theo wall-clock: máy A có đồng hồ chạy nhanh 200ms. Một ghi thực sự xảy ra sau từ máy B lại có timestamp nhỏ hơn và bị loại bỏ. Dữ liệu mất một cách âm thầm. Đây là rủi ro thực tế với các hệ thống như Cassandra khi dùng timestamp từ client.",
      "Giải pháp: dùng đồng hồ logic (Lamport clock, vector clock, hybrid logical clock) để xác định thứ tự nhân quả. Dùng version hoặc sequence do một nguồn duy nhất cấp (DB sequence, Kafka offset). Đo khoảng thời gian bằng monotonic clock chứ không dùng wall-clock.",
      "Lease và distributed lock dựa vào thời gian (lock hết hạn sau 10 giây) có thể bị phá khi process bị dừng vì GC pause hay đồng hồ nhảy, khiến hai bên cùng nghĩ mình giữ lock. Dùng fencing token, một số tăng dần được tài nguyên kiểm tra mỗi lần ghi, để từ chối người giữ lock đã hết hạn.",
    ],
    followUps: [
      {
        question: "Hybrid logical clock là gì?",
        answer: "Kết hợp thời gian vật lý với một bộ đếm logic: giá trị gần với wall-clock (dễ hiểu, dùng được cho truy vấn theo thời gian) nhưng vẫn đảm bảo thứ tự nhân quả kể cả khi đồng hồ lệch. CockroachDB và nhiều hệ phân tán dùng cách này.",
      },
      {
        question: "Vì sao đo thời gian thực thi phải dùng monotonic clock?",
        answer: "Wall-clock có thể nhảy lùi hay nhảy tới khi NTP điều chỉnh, nên hiệu hai thời điểm có thể âm hay sai lệch lớn. Monotonic clock chỉ tăng, đúng cho đo khoảng thời gian và timeout. Go time.Now() tự mang cả hai thành phần.",
      },
      {
        question: "Spanner dùng TrueTime để làm gì?",
        answer: "TrueTime trả về một khoảng thời gian có giới hạn sai số (nhờ đồng hồ nguyên tử và GPS). Spanner chờ hết khoảng bất định trước khi commit, đảm bảo thứ tự commit khớp thứ tự thời gian thực trên toàn cầu (external consistency).",
      },
    ],
  },
  {
    id: "architecture-senior-24",
    level: "senior",
    section: "Dữ liệu & nhất quán",
    topics: ["quorum", "replication", "consensus"],
    question: "Quorum (R + W > N) trong hệ thống replication hoạt động thế nào và đảm bảo được gì?",
    answer: "Với N bản sao, ghi thành công khi W bản xác nhận, đọc khi lấy được R bản. Nếu R + W > N thì tập đọc và tập ghi luôn giao nhau ít nhất một bản, nên lần đọc thấy được lần ghi gần nhất đã thành công. Điều chỉnh R và W để đánh đổi giữa latency đọc, latency ghi, và khả năng chịu lỗi.",
    explanation: [
      "Ví dụ N = 3, W = 2, R = 2: chịu được một node chết cho cả đọc lẫn ghi. W = 3, R = 1 thì đọc rất nhanh nhưng chỉ một node chết là không ghi được. W = 1, R = 1 nhanh nhất nhưng không đảm bảo đọc được giá trị mới.",
      "Quorum không tự động mang lại tính tuyến tính (linearizability). Ghi đồng thời, ghi thất bại một phần (thành công ở 1 node rồi bị báo lỗi), và sloppy quorum hay hinted handoff đều có thể làm lộ giá trị cũ hoặc giá trị mâu thuẫn. Vẫn cần cơ chế giải quyết xung đột như version vector hay read repair.",
      "Khi cần nhất quán mạnh thật sự (bầu leader, cấu hình, lock), hãy dùng thuật toán đồng thuận như Raft hay Paxos qua etcd, ZooKeeper, hoặc DB phân tán như Spanner hay CockroachDB, thay vì tự ghép quorum. Chúng xử lý được các trường hợp biên mà quorum đơn giản bỏ sót.",
    ],
    followUps: [
      {
        question: "Read repair và hinted handoff là gì?",
        answer: "Read repair: khi đọc từ nhiều replica thấy giá trị khác nhau, hệ thống ghi lại giá trị mới nhất vào replica cũ. Hinted handoff: khi replica đích tạm thời không có mặt, node khác giữ hộ lần ghi rồi chuyển lại sau, giúp ghi vẫn thành công.",
      },
      {
        question: "Sloppy quorum làm giảm đảm bảo gì?",
        answer: "Khi các node 'đúng' không có mặt, ghi vào node khác để vẫn đạt đủ W. Tăng tính sẵn sàng khi ghi, nhưng R + W > N không còn đảm bảo đọc thấy lần ghi mới nhất vì các node đã ghi không nằm trong tập sẽ được đọc.",
      },
      {
        question: "Raft bầu leader thế nào?",
        answer: "Node không nhận heartbeat từ leader trong thời gian chờ ngẫu nhiên sẽ thành candidate, tăng term và xin phiếu. Node nhận được phiếu của đa số trở thành leader. Log chỉ được commit khi đa số đã ghi, nên leader mới luôn có mọi entry đã commit.",
      },
    ],
  },

  // ---------- 4. Messaging & event-driven ----------
  {
    id: "architecture-middle-27",
    level: "middle",
    section: "Messaging & event-driven",
    topics: ["delivery-semantics", "at-least-once", "exactly-once"],
    question: "Khi nào nên dùng message queue thay vì gọi đồng bộ? Phân biệt các ngữ nghĩa giao nhận at-most-once, at-least-once, exactly-once, và vì sao exactly-once 'thật' gần như không tồn tại ngoài phạm vi một hệ thống.",
    answer: "At-most-once: ack trước khi xử lý, lỗi thì mất message nhưng không bao giờ trùng. At-least-once: ack sau khi xử lý, lỗi thì giao lại nên có thể trùng. Exactly-once thực tế là at-least-once cộng với xử lý idempotent hoặc transaction, để hiệu ứng cuối cùng chỉ xảy ra một lần.",
    explanation: [
      "Trong mạng không tin cậy, bên gửi không phân biệt được 'message mất' với 'ack bị mất'. Muốn không mất thì phải gửi lại, mà gửi lại thì có thể trùng. Vì vậy at-least-once là mặc định hợp lý cho dữ liệu quan trọng.",
      "Kafka có exactly-once semantics (idempotent producer kết hợp transaction) nhưng chỉ trong phạm vi đọc từ Kafka rồi ghi vào Kafka. Khi consumer ghi vào DB hoặc gọi API bên ngoài, bạn vẫn phải tự đảm bảo idempotency. Ví dụ lưu offset cùng kết quả trong một transaction DB, hoặc dùng bảng processed_message_ids.",
      "At-most-once chấp nhận được cho dữ liệu kém quan trọng và có khối lượng lớn: metric, log debug, sự kiện tracking UI. Mất vài phần nghìn không ảnh hưởng tới quyết định, và đổi lại hệ thống đơn giản, nhanh hơn.",
      "Dùng queue khi người gọi không cần kết quả ngay (gửi email, tạo thumbnail), cần làm mượt đợt tải đột biến, tác vụ chạy lâu hơn thời gian chờ chấp nhận được, hay muốn tách rời để một bên chết không kéo bên kia. Cái giá là thêm hệ thống cần vận hành, debug khó hơn, phải xử lý trùng lặp và thứ tự, và người dùng phải chấp nhận kết quả đến sau.",
    ],
    followUps: [
      {
        question: "Không nên dùng queue trong trường hợp nào?",
        answer: "Khi người dùng cần câu trả lời ngay để tiếp tục (kiểm tra mật khẩu, xem tồn kho), hay khi luồng thực chất là request-reply được bọc qua queue: chỉ thêm latency và độ phức tạp mà không có lợi ích.",
      },
      {
        question: "Vì sao bên gửi không phân biệt được 'message mất' với 'ack mất'?",
        answer: "Trong cả hai trường hợp, bên gửi đều không nhận được xác nhận trong thời gian chờ. Muốn không mất thì phải gửi lại, mà gửi lại thì có thể trùng nếu lần đầu thực ra đã thành công. Đây là bài toán Two Generals.",
      },
      {
        question: "Đạt hiệu ứng exactly-once khi consumer ghi vào DB thế nào?",
        answer: "Lưu offset hay message id đã xử lý cùng kết quả nghiệp vụ trong một transaction DB. Message trùng bị phát hiện qua unique constraint và bỏ qua. Kết hợp at-least-once của broker với idempotency ở đích.",
      },
    ],
  },
  {
    id: "architecture-middle-28",
    level: "middle",
    section: "Messaging & event-driven",
    topics: ["kafka", "partition", "consumer-group"],
    question: "Topic, partition và consumer group trong Kafka liên quan với nhau thế nào?",
    answer: "Topic được chia thành nhiều partition, mỗi partition là một log có thứ tự. Message cùng key luôn vào cùng một partition. Trong một consumer group, mỗi partition chỉ được giao cho một consumer, nên số partition là giới hạn trên của số consumer xử lý song song. Mỗi group có offset riêng nên đọc độc lập với các group khác.",
    explanation: [
      "Thứ tự chỉ được đảm bảo trong một partition. Muốn các sự kiện của cùng một đơn hàng được xử lý đúng thứ tự thì dùng order_id làm key. Không có key thì message được rải đều nhưng không có thứ tự nào giữa chúng.",
      "Có 12 partition thì tối đa 12 consumer trong một group hoạt động. Consumer thứ 13 ngồi chơi. Tăng số partition sau này làm thay đổi ánh xạ key sang partition, phá thứ tự của các key đang có. Hãy chọn số partition ban đầu với dư địa tăng trưởng.",
      "Rebalance xảy ra khi consumer vào hoặc ra khỏi group, và việc xử lý tạm dừng. Consumer xử lý quá lâu, vượt max.poll.interval.ms, sẽ bị coi là chết, gây rebalance liên tục. Dùng cooperative rebalancing và đặt giới hạn số bản ghi mỗi lần poll hợp lý.",
    ],
    followUps: [
      {
        question: "Consumer group có nhiều consumer hơn số partition thì sao?",
        answer: "Các consumer thừa không được gán partition nào và ngồi chơi (có thể làm dự phòng). Muốn tăng song song thì phải tăng số partition, hay xử lý song song bên trong mỗi consumer.",
      },
      {
        question: "Hai service khác nhau cùng đọc một topic thì dùng chung group hay khác group?",
        answer: "Khác group: mỗi group có offset riêng và nhận đầy đủ mọi message. Dùng chung group nghĩa là chia nhau message, mỗi message chỉ tới một trong hai service, gần như luôn là lỗi.",
      },
      {
        question: "Rebalance ảnh hưởng tới xử lý thế nào?",
        answer: "Partition được phân lại giữa các consumer, xử lý tạm dừng (với giao thức eager là toàn bộ group), và message đã xử lý nhưng chưa commit offset có thể bị xử lý lại bởi consumer mới. Cooperative rebalancing và static membership giảm tác động.",
      },
    ],
  },
  {
    id: "architecture-senior-02",
    level: "senior",
    section: "Messaging & event-driven",
    topics: ["messaging", "ordering", "event-stream"],
    question: "Làm sao xử lý yêu cầu về thứ tự (ordering) trong event stream?",
    answer: "Xác định thứ tự cần có ở phạm vi nào, thường là theo từng entity chứ không phải toàn cục. Partition theo entity id để giữ thứ tự trong phạm vi đó. Consumer xử lý tuần tự theo key. Event mang version hoặc sequence để consumer phát hiện và bỏ qua event đến muộn hoặc cũ hơn trạng thái hiện tại.",
    explanation: [
      "Thứ tự toàn cục buộc chỉ có một partition và một consumer, tức là không mở rộng được. Hầu như nghiệp vụ chỉ cần 'các sự kiện của đơn hàng 42 theo đúng thứ tự', và đơn 42 với đơn 43 có thể xử lý song song.",
      "Thứ tự vẫn có thể bị phá: producer retry làm message đến sai thứ tự (nên bật idempotent producer), consumer xử lý song song bên trong một partition để tăng tốc, hay dữ liệu đến từ nhiều nguồn khác nhau. Version trên event (aggregate version) cho phép consumer tự kiểm tra: chỉ áp dụng khi version = hiện tại + 1, hoặc bỏ qua nếu nhỏ hơn.",
      "Một chiến lược khác là thiết kế consumer không phụ thuộc thứ tự: event chứa trạng thái đầy đủ (event-carried state transfer) thay vì chỉ chứa phần thay đổi, và consumer chỉ giữ bản có version cao nhất. Cách này đơn giản hơn nhiều so với việc cố đảm bảo thứ tự tuyệt đối.",
    ],
    followUps: [
      {
        question: "Idempotent producer của Kafka giúp gì cho thứ tự?",
        answer: "Khi retry với nhiều request đang bay, batch sau có thể được ghi trước batch trước bị lỗi tạm thời. Idempotent producer gắn số thứ tự để broker từ chối ghi sai thứ tự và loại bản trùng, giữ thứ tự trong partition.",
      },
      {
        question: "Event-carried state transfer giúp đơn giản hóa vấn đề thứ tự thế nào?",
        answer: "Mỗi event chứa trạng thái đầy đủ của thực thể tại thời điểm đó kèm version. Consumer chỉ cần giữ bản có version cao nhất, bỏ qua bản cũ, không cần áp dụng từng thay đổi theo đúng thứ tự.",
      },
      {
        question: "Thứ tự toàn cục có bao giờ cần thiết không?",
        answer: "Hiếm, ví dụ log kiểm toán cần một thứ tự duy nhất hay sổ cái chuỗi khối. Khi đó chấp nhận giới hạn throughput (một partition) hay dùng cơ chế sắp xếp có chi phí cao. Phần lớn bài toán chỉ cần thứ tự theo thực thể.",
      },
    ],
  },
  {
    id: "architecture-senior-03",
    level: "senior",
    section: "Messaging & event-driven",
    topics: ["saga", "distributed-transaction", "compensation"],
    question: "Saga thay thế distributed transaction (2PC) như thế nào? Orchestration và choreography khác nhau ra sao?",
    answer: "Saga chia giao dịch lớn thành chuỗi các transaction cục bộ ở từng service. Mỗi bước có một hành động bù trừ (compensation) để hoàn tác về mặt nghiệp vụ khi bước sau thất bại. Orchestration dùng một điều phối viên trung tâm ra lệnh cho từng bước. Choreography để các service tự phản ứng với event của nhau.",
    explanation: [
      "Ví dụ đặt chuyến đi: giữ vé máy bay, rồi giữ khách sạn, rồi thanh toán. Thanh toán thất bại thì chạy bù trừ theo thứ tự ngược: hủy khách sạn, hủy vé. Saga không có tính cô lập (isolation): người khác có thể thấy trạng thái trung gian 'đã giữ vé', nên cần trạng thái pending và các biện pháp đối phó (semantic lock).",
      "Orchestration (Temporal, Step Functions, hoặc tự viết state machine) cho luồng dễ đọc, dễ theo dõi, dễ thay đổi, phù hợp khi có nhiều bước và nhiều nhánh. Choreography tách rời tốt hơn nhưng luồng nằm rải rác trong nhiều service, dễ thành mạng event khó hiểu khi vượt quá 3–4 bước.",
      "Mỗi bước và mỗi hành động bù trừ phải idempotent và retry được. Có những bước không bù trừ được, như email đã gửi, nên hãy đặt chúng ở cuối saga. Cần lưu trạng thái của saga bền vững để tiếp tục sau khi crash, và có công cụ để xử lý thủ công các saga bị kẹt.",
    ],
    followUps: [
      {
        question: "Semantic lock trong saga là gì?",
        answer: "Đánh dấu tài nguyên ở trạng thái đang xử lý (đơn hàng PENDING, ghế đang giữ) để các thao tác khác biết và không coi trạng thái trung gian là cuối cùng. Bù đắp cho việc saga không có tính cô lập như transaction.",
      },
      {
        question: "Hành động bù trừ có phải là rollback không?",
        answer: "Không. Rollback xóa như chưa từng xảy ra, còn bù trừ là một thao tác nghiệp vụ mới đảo ngược hiệu ứng (hoàn tiền thay vì xóa giao dịch, hủy đặt phòng). Lịch sử vẫn ghi nhận cả hai, và bù trừ cũng có thể thất bại nên phải retry được.",
      },
      {
        question: "Đặt bước không thể bù trừ ở đâu trong saga?",
        answer: "Ở cuối, sau khi mọi bước có thể thất bại đã thành công (pivot transaction). Ví dụ gửi email xác nhận hay giao hàng chỉ thực hiện khi thanh toán và giữ hàng đã chắc chắn.",
      },
    ],
  },
  {
    id: "architecture-senior-16",
    level: "senior",
    section: "Messaging & event-driven",
    topics: ["messaging", "poison-message", "dead-letter-queue"],
    question: "Poison message là gì và nên được xử lý thế nào?",
    answer: "Poison message là message luôn làm consumer thất bại (sai định dạng, dữ liệu vi phạm bất biến, bug). Nếu cứ retry mãi, nó chặn cả partition hoặc hàng đợi phía sau. Cần giới hạn số lần retry, chuyển message sang dead letter queue (DLQ) kèm thông tin lỗi, cảnh báo, và có công cụ xem, sửa, đưa lại vào hàng đợi.",
    explanation: [
      "Phân loại lỗi: lỗi tạm thời (DB timeout, downstream 503) thì retry có backoff, có thể qua retry topic với độ trễ tăng dần. Lỗi vĩnh viễn (parse fail, validation fail) thì retry vô ích và nên chuyển ngay sang DLQ.",
      "Với Kafka, một message lỗi ở đầu partition chặn mọi message phía sau nếu consumer không commit qua nó. Vì vậy chiến lược 'skip sang DLQ' là bắt buộc. Nếu có yêu cầu thứ tự, cần cân nhắc: bỏ qua message lỗi có thể khiến các message sau của cùng entity bị xử lý trên trạng thái sai.",
      "DLQ không phải thùng rác: phải có cảnh báo khi có message mới, dashboard theo dõi, người chịu trách nhiệm, và runbook xử lý. Lưu kèm message gốc, lý do lỗi, stack trace, và số lần thử để debug và replay sau khi sửa bug.",
    ],
    followUps: [
      {
        question: "Retry topic với độ trễ tăng dần trong Kafka triển khai thế nào?",
        answer: "Tạo các topic orders.retry.1m, orders.retry.10m. Consumer của mỗi topic chờ tới khi đủ độ trễ kể từ timestamp của message (pause partition nếu chưa tới hạn) rồi xử lý. Lỗi tiếp thì chuyển sang topic có độ trễ dài hơn, hết số lần thì vào DLQ.",
      },
      {
        question: "Nên lưu gì cùng message trong DLQ?",
        answer: "Message gốc nguyên vẹn (cả key và header), lỗi và stack trace, số lần đã thử, thời điểm, topic và offset gốc, và phiên bản consumer đã xử lý. Đủ để debug và phát lại sau khi sửa.",
      },
      {
        question: "Phát lại message từ DLQ có rủi ro gì?",
        answer: "Thứ tự đã bị đảo (message cũ được xử lý sau message mới của cùng thực thể), dữ liệu đã thay đổi kể từ lúc lỗi. Consumer cần kiểm tra version hay trạng thái hiện tại trước khi áp dụng, và phát lại có kiểm soát theo lô.",
      },
    ],
  },
  {
    id: "architecture-senior-25",
    level: "senior",
    section: "Messaging & event-driven",
    topics: ["cqrs", "event-sourcing"],
    question: "CQRS và Event Sourcing là gì? Khi nào đáng dùng, khi nào không?",
    answer: "CQRS tách mô hình ghi (command, áp các quy tắc nghiệp vụ) khỏi mô hình đọc (query, tối ưu cho hiển thị). Event Sourcing lưu chuỗi sự kiện đã xảy ra làm nguồn sự thật thay vì lưu trạng thái hiện tại, và trạng thái được dựng lại bằng cách replay. Chúng đáng dùng khi cần audit đầy đủ, nhiều góc nhìn đọc rất khác nhau, hoặc domain có tính thời gian mạnh. Với CRUD thông thường thì không đáng.",
    explanation: [
      "CQRS có thể áp dụng nhẹ nhàng: cùng một DB nhưng tách code xử lý command khỏi code query, hoặc thêm vài read model (bảng denormalize, search index) được cập nhật từ event. Không bắt buộc phải đi kèm Event Sourcing.",
      "Event Sourcing mang lại lịch sử đầy đủ (ai làm gì, khi nào), khả năng tái dựng trạng thái tại một thời điểm bất kỳ, và tạo read model mới bằng cách replay. Nó phù hợp với ledger kế toán, hệ thống pháp lý, hay quy trình phức tạp.",
      "Cái giá rất lớn: schema của event là vĩnh viễn (phải versioning và upcasting), replay chậm khi chuỗi dài (cần snapshot), read model luôn nhất quán cuối cùng, xóa dữ liệu cá nhân theo GDPR khó (crypto-shredding), và đội ngũ phải học một mô hình tư duy mới. Áp dụng cho một bounded context có lý do rõ ràng, không áp dụng cho cả hệ thống.",
    ],
    followUps: [
      {
        question: "Snapshot trong event sourcing giải quyết gì?",
        answer: "Thực thể có hàng nghìn event phải replay chậm. Snapshot lưu trạng thái tại một version, khi nạp chỉ cần đọc snapshot rồi áp dụng các event sau đó.",
      },
      {
        question: "Upcasting là gì?",
        answer: "Chuyển event phiên bản cũ sang cấu trúc mới khi đọc, vì event đã lưu không được sửa. Cho phép code chỉ làm việc với phiên bản mới nhất trong khi kho vẫn chứa nhiều phiên bản.",
      },
      {
        question: "Xóa dữ liệu cá nhân trong hệ event sourcing thế nào?",
        answer: "Event là bất biến nên không xóa được trực tiếp. Crypto-shredding: mã hóa dữ liệu cá nhân trong event bằng khóa riêng theo người dùng, khi cần xóa thì hủy khóa, dữ liệu trở thành không đọc được ở mọi nơi.",
      },
    ],
  },

  // ---------- 5. Resilience ----------
  {
    id: "architecture-middle-07",
    level: "middle",
    section: "Resilience",
    topics: ["timeout", "resilience"],
    question: "Vì sao timeout là yêu cầu kiến trúc cơ bản cho mọi lời gọi qua mạng?",
    answer: "Không có timeout, một dependency chậm hay treo sẽ giữ thread, connection và bộ nhớ của bên gọi vô thời hạn. Tài nguyên cạn dần và bên gọi cũng ngừng phục vụ, tức sự cố lan dây chuyền (cascading failure). Timeout biến 'chờ mãi' thành 'lỗi nhanh' mà hệ thống có thể xử lý.",
    explanation: [
      "Mọi lời gọi qua mạng đều phải có timeout: HTTP, gRPC, DB, cache, queue, DNS. Thư viện mặc định thường là vô hạn hoặc rất dài. Giá trị nên dựa trên latency thực tế (một chút trên p99) và tổng thời gian còn lại của request, không đặt 30 giây theo thói quen.",
      "Timeout phải nhất quán theo tầng: timeout của client ngoài cùng phải lớn hơn tổng thời gian các tầng bên trong. Nếu load balancer cắt ở 30 giây mà service vẫn chờ DB tới 60 giây, service làm việc cho một client đã bỏ đi từ lâu.",
      "Timeout xong cần quyết định tiếp: retry (nếu idempotent và còn thời gian), fallback (giá trị mặc định, dữ liệu cache cũ), hay trả lỗi. Đo tỉ lệ timeout theo từng dependency, vì nó thường là tín hiệu sớm nhất của sự cố ở downstream.",
    ],
    followUps: [
      {
        question: "Timeout nên đặt nhất quán giữa các tầng thế nào?",
        answer: "Timeout của tầng ngoài phải lớn hơn tổng thời gian của các tầng bên trong (kể cả retry). Nếu load balancer cắt ở 30 giây mà service chờ DB 60 giây, service làm việc cho client đã bỏ đi. Tốt nhất là truyền deadline từ ngoài vào trong.",
      },
      {
        question: "Timeout xảy ra thì thao tác ghi đã thành công hay chưa?",
        answer: "Không biết: request có thể đã được xử lý xong nhưng response bị mất. Vì vậy thao tác ghi cần idempotency key để retry an toàn, hay có cách truy vấn lại trạng thái.",
      },
      {
        question: "Timeout khi lấy kết nối từ pool khác timeout của lời gọi thế nào?",
        answer: "Pool đầy thì request chờ kết nối, có thể lâu hơn bản thân lời gọi. Đặt timeout ngắn cho việc lấy kết nối để fail fast khi pool cạn, thay vì xếp hàng mãi và làm chậm mọi thứ.",
      },
    ],
  },
  {
    id: "architecture-middle-29",
    level: "middle",
    section: "Resilience",
    topics: ["retry", "backoff", "jitter"],
    question: "Vì sao retry cần exponential backoff và jitter?",
    answer: "Exponential backoff (chờ 100ms, 200ms, 400ms...) cho hệ thống đang gặp sự cố thời gian để hồi phục thay vì bị dội request liên tục. Jitter (thêm ngẫu nhiên vào thời gian chờ) ngăn hàng nghìn client cùng retry vào đúng một thời điểm, tạo các đợt tải đồng loạt lặp lại.",
    explanation: [
      "Không có jitter: dịch vụ sập lúc 10:00:00, mọi client retry đúng lúc 10:00:00.1, rồi 10:00:00.3, rồi 10:00:00.7. Các đợt tải tập trung khiến dịch vụ vừa hồi phục lại sập ngay. Với 'full jitter', thời gian chờ là ngẫu nhiên trong [0, base × 2^attempt], nên tải được trải đều.",
      "Luôn giới hạn: số lần thử tối đa (thường 2–3), thời gian chờ tối đa mỗi lần, và tổng thời gian không vượt deadline của request. Tôn trọng header Retry-After nếu server gửi về.",
      "Retry chỉ dành cho lỗi tạm thời và thao tác an toàn khi lặp lại. Ở quy mô lớn, thêm retry budget (ví dụ retry không được vượt 10% số request thành công) để retry không bao giờ khuếch đại tải lên nhiều lần khi sự cố diện rộng.",
    ],
    followUps: [
      {
        question: "Full jitter và equal jitter khác nhau thế nào?",
        answer: "Full jitter: thời gian chờ ngẫu nhiên trong [0, base × 2^n], trải tải tốt nhất. Equal jitter: một nửa cố định cộng một nửa ngẫu nhiên, đảm bảo chờ tối thiểu. Nghiên cứu của AWS cho thấy full jitter thường cho tổng tải và thời gian hoàn thành tốt nhất.",
      },
      {
        question: "Retry ở nhiều tầng nhân số request lên thế nào?",
        answer: "Ba tầng, mỗi tầng retry 3 lần, một lỗi ở đáy thành 27 lần gọi. Chỉ retry ở một tầng (thường gần client nhất có đủ ngữ cảnh), các tầng còn lại fail fast.",
      },
      {
        question: "Có nên retry khi nhận 429 Too Many Requests không?",
        answer: "Có, nhưng tôn trọng Retry-After nếu có, và backoff dài hơn. Server đang nói rõ là bạn gửi quá nhanh, retry dồn dập sẽ làm tình hình tệ hơn và có thể bị chặn lâu hơn.",
      },
    ],
  },
  {
    id: "architecture-middle-08",
    level: "middle",
    section: "Resilience",
    topics: ["circuit-breaker", "resilience"],
    question: "Circuit breaker hoạt động thế nào và dùng để làm gì?",
    answer: "Circuit breaker theo dõi tỉ lệ lỗi hoặc timeout của một dependency. Vượt ngưỡng thì nó chuyển sang trạng thái mở (open): từ chối ngay mọi lời gọi trong một khoảng thời gian, thay vì chờ timeout. Sau đó chuyển sang nửa mở (half-open), cho một vài request thử. Thành công thì đóng lại, thất bại thì mở tiếp.",
    explanation: [
      "Lợi ích kép: bên gọi không lãng phí thread chờ timeout cho một dependency chắc chắn sẽ lỗi, nên vẫn phục vụ được các chức năng khác. Dependency đang gặp sự cố cũng được giảm tải để hồi phục.",
      "Khi mạch mở, cần một hành vi fallback có chủ đích: trả dữ liệu cache, giá trị mặc định, ẩn tính năng phụ (không hiện gợi ý sản phẩm), hoặc trả lỗi rõ ràng (503). Breaker mà không có fallback chỉ giúp lỗi nhanh hơn.",
      "Cấu hình cần cẩn thận: ngưỡng dựa trên tỉ lệ (không phải số lỗi tuyệt đối), số request tối thiểu trong cửa sổ để không mở vì vài lỗi lẻ lúc ít traffic, và breaker riêng cho từng dependency hoặc từng endpoint. Xuất trạng thái breaker thành metric và cảnh báo khi mạch mở.",
    ],
    followUps: [
      {
        question: "Ngưỡng mở mạch nên dựa trên số lỗi hay tỉ lệ lỗi?",
        answer: "Tỉ lệ lỗi trong cửa sổ trượt, kèm số request tối thiểu. Số lỗi tuyệt đối mở mạch quá dễ khi traffic cao và không bao giờ mở khi traffic thấp. Có thể tính cả lời gọi chậm (slow call rate) như lỗi.",
      },
      {
        question: "Trạng thái half-open hoạt động thế nào?",
        answer: "Sau thời gian chờ, cho một số ít request thử đi qua. Nếu thành công đủ tỉ lệ thì đóng mạch, nếu lỗi thì mở lại và chờ tiếp. Tránh dồn toàn bộ traffic vào một dependency vừa mới hồi phục.",
      },
      {
        question: "Circuit breaker nên đặt theo dependency hay theo endpoint?",
        answer: "Thường theo dependency, nhưng nếu một endpoint của dependency lỗi trong khi các endpoint khác vẫn ổn, breaker chung sẽ chặn cả phần đang tốt. Endpoint có đặc điểm khác hẳn (một API báo cáo chậm) nên có breaker riêng.",
      },
    ],
  },
  {
    id: "architecture-middle-30",
    level: "middle",
    section: "Resilience",
    topics: ["rate-limiting", "token-bucket", "sliding-window"],
    question: "Thiết kế rate limiting cho một API: bảo vệ những gì, chọn khóa giới hạn (IP, user, API key, tenant) ra sao, so sánh thuật toán fixed window, sliding window, token bucket, và triển khai phân tán thế nào?",
    answer: "Fixed window đếm theo khung cố định (mỗi phút): đơn giản nhưng cho phép gấp đôi giới hạn ở ranh giới hai khung. Sliding window (log hoặc counter có trọng số) mượt hơn và chính xác hơn. Token bucket nạp token với tốc độ đều và cho phép burst tới dung lượng của bucket. Token bucket là lựa chọn phổ biến nhất cho API.",
    explanation: [
      "Rate limiting bảo vệ hệ thống khỏi quá tải (đột biến, client lỗi gọi vòng lặp), bảo vệ công bằng giữa các khách hàng, chống lạm dụng (brute force, scraping, spam), và kiểm soát chi phí với dịch vụ tính tiền theo lượt. Áp dụng nhiều tầng: edge theo IP cho tấn công thô, gateway theo API key hay user, và trong service cho tài nguyên đắt.",
      "Chọn khóa theo danh tính có ý nghĩa nhất với mục tiêu: endpoint đã xác thực thì theo user, API key hay tenant (gắn với gói dịch vụ), endpoint công khai như đăng nhập thì theo IP kết hợp tài khoản đích. Chỉ dựa vào IP thì chặn oan người dùng chung NAT và dễ bị vượt qua bằng xoay vòng IP. Lấy IP thật sau proxy từ nguồn đáng tin.",
      "Fixed window đơn giản nhưng cho phép gấp đôi giới hạn ở ranh giới hai cửa sổ. Sliding window counter ước lượng bằng count_hiện_tại + count_trước × phần_còn_lại, khắc phục với chi phí thấp. Token bucket có hai tham số trực quan (tốc độ trung bình và burst cho phép), phù hợp hành vi thật của người dùng, là lựa chọn phổ biến nhất.",
      "Triển khai phân tán: bộ đếm trong Redis với script Lua để nguyên tử, hay giới hạn cục bộ ở từng instance (limit chia số instance) để không phụ thuộc Redis. Phản hồi 429 kèm Retry-After và các header RateLimit. Quyết định trước hành vi khi kho đếm lỗi: cho qua hay chặn.",
    ],
    followUps: [
      {
        question: "Chống brute force đăng nhập cần giới hạn theo những khóa nào?",
        answer: "Theo tài khoản đích (bất kể IP) để chống thử nhiều mật khẩu vào một tài khoản từ nhiều IP, theo IP để chống thử nhiều tài khoản từ một nguồn, và theo toàn hệ thống để phát hiện credential stuffing diện rộng.",
      },
      {
        question: "Rate limit theo chi phí (cost-based) là gì?",
        answer: "Mỗi request trừ số 'điểm' theo chi phí ước lượng thay vì 1, ví dụ truy vấn GraphQL phức tạp tốn nhiều điểm hơn truy vấn đơn giản. Phù hợp với API có các thao tác chênh lệch chi phí lớn.",
      },
      {
        question: "Giới hạn đồng thời (concurrency limit) khác rate limit thế nào?",
        answer: "Rate limit giới hạn số request mỗi đơn vị thời gian. Concurrency limit giới hạn số request đang xử lý cùng lúc, tự động thích ứng khi request chậm đi, nên bảo vệ tài nguyên tốt hơn với thao tác có thời gian xử lý biến động.",
      },
    ],
  },
  {
    id: "architecture-senior-07",
    level: "senior",
    section: "Resilience",
    topics: ["bulkhead", "isolation", "resilience"],
    question: "Bulkhead ngăn failure lan dây chuyền như thế nào?",
    answer: "Giống các khoang kín của tàu thủy, bulkhead chia tài nguyên (thread pool, connection pool, semaphore, cả instance hay cluster) thành các phần riêng cho từng dependency hoặc từng loại khách hàng. Một phần bị cạn kiệt không lấy mất tài nguyên của các phần còn lại.",
    explanation: [
      "Không có bulkhead: service dùng chung một pool 200 thread để gọi cả payment, recommendation và inventory. Recommendation chậm đi thì 200 thread dần kẹt ở đó, và thanh toán (chức năng quan trọng nhất) cũng ngừng hoạt động vì không còn thread.",
      "Có bulkhead: mỗi dependency có giới hạn đồng thời riêng, ví dụ recommendation tối đa 30. Vượt giới hạn thì từ chối ngay và dùng fallback. Payment vẫn có phần tài nguyên của nó. Kết hợp với timeout và circuit breaker thành bộ ba resilience cơ bản.",
      "Ở cấp hạ tầng: tách cluster hoặc instance cho các loại tải khác nhau (API cho người dùng và job batch nặng), tách theo tenant lớn (cell-based architecture), tách DB replica cho báo cáo. Đánh đổi là hiệu quả sử dụng tài nguyên thấp hơn, vì phần dư của khoang này không cho khoang khác mượn được.",
    ],
    followUps: [
      {
        question: "Cell-based architecture liên quan gì tới bulkhead?",
        answer: "Cell là bulkhead ở mức toàn hệ thống: mỗi cell một bản sao đầy đủ của stack phục vụ một phần khách hàng, nên sự cố hay deploy lỗi chỉ ảnh hưởng một cell.",
      },
      {
        question: "Bulkhead theo khách hàng (per-tenant) dùng khi nào?",
        answer: "Khi một khách hàng lớn có thể chiếm hết tài nguyên (export khổng lồ, traffic đột biến). Tách hàng đợi, worker pool hay hạn mức riêng theo tenant hay theo cấp tenant để khách hàng khác không bị ảnh hưởng.",
      },
      {
        question: "Bulkhead có làm lãng phí tài nguyên không?",
        answer: "Có, vì phần dư của khoang này không cho khoang khác mượn được. Cân bằng bằng cách kết hợp phần riêng đảm bảo tối thiểu với phần chung có giới hạn, hay điều chỉnh kích thước theo dữ liệu sử dụng thực tế.",
      },
    ],
  },
  {
    id: "architecture-senior-26",
    level: "senior",
    section: "Resilience",
    topics: ["load-shedding", "graceful-degradation", "overload"],
    question: "Load shedding và graceful degradation là gì? Thiết kế thế nào để hệ thống quá tải vẫn phục vụ được phần quan trọng?",
    answer: "Load shedding là chủ động từ chối một phần request khi quá tải, để phần còn lại vẫn được phục vụ với latency tốt, thay vì để mọi request cùng chậm rồi cùng thất bại. Graceful degradation là tắt bớt các tính năng phụ (gợi ý, ảnh độ phân giải cao, đếm realtime) để giữ chức năng cốt lõi.",
    explanation: [
      "Một hệ thống quá tải mà không shed sẽ rơi vào trạng thái goodput bằng 0: request được xử lý nhưng tới lúc xong thì client đã timeout, nên mọi công sức đều vô ích. Shed sớm (ở biên, trước khi tốn tài nguyên) dựa trên tín hiệu như độ dài hàng đợi, số request đang xử lý, hay latency vượt ngưỡng.",
      "Ưu tiên request theo mức quan trọng: thanh toán và checkout trước, duyệt sản phẩm sau, crawler và tác vụ nền cuối cùng. Gán mức ưu tiên ở biên (header hoặc phân loại endpoint) và truyền xuống các tầng sau, để mọi tầng shed theo cùng một thứ tự.",
      "Graceful degradation cần được thiết kế từ trước bằng feature flag hoặc kill switch cho từng tính năng phụ, và diễn tập thường xuyên. Trong sự cố, không ai muốn lần đầu bật một flag chưa từng được thử.",
    ],
    followUps: [
      {
        question: "Adaptive concurrency limit là gì?",
        answer: "Thuật toán (như Netflix concurrency-limits, dựa trên ý tưởng của TCP Vegas) tự điều chỉnh số request đồng thời được phép dựa trên latency đo được: latency tăng thì giảm giới hạn, ổn định thì tăng dần. Không cần đặt ngưỡng cố định.",
      },
      {
        question: "Shed request ở đâu là hiệu quả nhất?",
        answer: "Càng sớm càng tốt (ở edge hay gateway), trước khi request tiêu tốn tài nguyên của các tầng phía sau. Từ chối nhanh bằng 503 kèm Retry-After rẻ hơn rất nhiều so với xử lý dở rồi timeout.",
      },
      {
        question: "Kill switch khác feature flag thông thường thế nào?",
        answer: "Kill switch là flag vận hành dài hạn, được thiết kế để tắt nhanh một tính năng tốn tài nguyên hay đang lỗi trong sự cố, có quyền truy cập rõ ràng và được diễn tập. Không phải flag phát hành tạm thời rồi xóa.",
      },
    ],
  },

  // ---------- 6. API & bảo mật ----------
  {
    id: "architecture-middle-11",
    level: "middle",
    section: "API & bảo mật",
    topics: ["api-design", "idempotency", "http-methods"],
    question: "Endpoint nào cần idempotency, và vì sao POST tạo tài nguyên cần được xử lý đặc biệt?",
    answer: "Mọi thao tác ghi có thể bị gửi lại (do client retry khi timeout, người dùng bấm nút hai lần, hay message được giao lại) đều nên idempotent. GET, PUT và DELETE vốn idempotent theo ngữ nghĩa HTTP. POST thì không, nên cần idempotency key để lần gửi thứ hai trả về kết quả của lần đầu thay vì tạo bản ghi mới.",
    explanation: [
      "Kịch bản: client gửi POST /payments, server xử lý thành công nhưng response bị mất do mạng chập chờn. Client không biết kết quả nên retry. Không có idempotency là trừ tiền hai lần. Timeout không có nghĩa là thất bại, mà là không biết kết quả.",
      "Idempotency key do client sinh (UUID) cho mỗi ý định thao tác và gửi qua header. Server lưu key cùng response với ràng buộc unique. Thay vì key, có thể dùng natural key nếu nghiệp vụ có sẵn, như mã đơn hàng phía client hay số hóa đơn.",
      "PUT idempotent về kết quả trạng thái, nhưng vẫn có side effect cần xem xét (gửi email mỗi lần cập nhật). DELETE lần hai nên trả 204 hoặc 404 một cách nhất quán, không phải 500. Hãy viết test gọi mỗi endpoint ghi hai lần liên tiếp và kiểm tra trạng thái cuối cùng.",
    ],
    followUps: [
      {
        question: "Idempotency key nên do client hay server sinh?",
        answer: "Client sinh, vì key phải tồn tại trước khi gửi request lần đầu để lần retry dùng lại đúng key đó. Server chỉ lưu và kiểm tra.",
      },
      {
        question: "PUT có phải lúc nào cũng an toàn để retry không?",
        answer: "PUT idempotent về trạng thái cuối, nhưng nếu có side effect như gửi email mỗi lần cập nhật hay ghi audit, retry vẫn tạo side effect lặp. Cần cân nhắc side effect của từng endpoint.",
      },
      {
        question: "Bấm nút gửi hai lần trên form thì xử lý ở đâu?",
        answer: "Cả hai phía: client vô hiệu hóa nút sau lần bấm đầu và sinh idempotency key khi mở form, server dùng key đó để chặn trùng. Chỉ dựa vào client thì không đủ vì mạng có thể gửi lại.",
      },
    ],
  },
  {
    id: "architecture-middle-22",
    level: "middle",
    section: "API & bảo mật",
    topics: ["api-design", "pagination"],
    question: "API trả về danh sách nên thiết kế phân trang và metadata thế nào?",
    answer: "Luôn phân trang với giới hạn mặc định và giới hạn tối đa. Ưu tiên cursor (keyset) pagination cho dữ liệu lớn hoặc thay đổi liên tục. Trả kèm cursor của trang tiếp theo (hoặc has_more), và chỉ trả tổng số nếu thực sự cần, vì đếm chính xác rất tốn kém. Thứ tự sắp xếp phải xác định và ổn định.",
    explanation: [
      "Endpoint danh sách không giới hạn là quả bom hẹn giờ: hôm nay trả 50 bản ghi, sau một năm trả 500.000 bản và làm sập cả service lẫn client. Đặt limit mặc định (20) và tối đa (100) ngay từ phiên bản đầu, vì thêm vào sau là thay đổi phá vỡ.",
      "Cursor nên là chuỗi mờ (opaque, base64 của khóa sắp xếp cuối cùng), để server có thể đổi cách triển khai bên trong mà không phá client. Response dạng { data: [...], next_cursor: \"...\" } hoặc qua Link header. Cursor cần ổn định khi dữ liệu thay đổi, khác với offset.",
      "Lọc và sắp xếp chỉ cho phép trên các trường có index phù hợp, theo whitelist. Cho client sắp xếp tùy ý theo trường nào cũng được dễ tạo ra truy vấn chậm, và là vector tấn công DoS.",
    ],
    followUps: [
      {
        question: "Có nên trả tổng số bản ghi trong mọi API danh sách không?",
        answer: "Không nhất thiết. Đếm chính xác trên bảng lớn rất tốn. Nhiều API chỉ trả has_more hay next_cursor, và nếu UI cần tổng thì trả ước lượng hay để một endpoint riêng.",
      },
      {
        question: "Cho phép client lọc và sắp xếp tùy ý có rủi ro gì?",
        answer: "Tạo ra truy vấn không có index phù hợp, chậm và tốn tài nguyên, có thể bị lợi dụng để DoS. Chỉ cho phép lọc và sắp xếp theo whitelist các trường đã có index.",
      },
      {
        question: "Link header (RFC 8288) dùng cho phân trang thế nào?",
        answer: "Server trả header Link với rel=next, rel=prev chứa URL trang tiếp theo (như GitHub API). Client chỉ việc theo link, server có thể đổi cơ chế phân trang bên trong mà không phá client.",
      },
    ],
  },
  {
    id: "architecture-middle-31",
    level: "middle",
    section: "API & bảo mật",
    topics: ["rest", "grpc", "graphql"],
    question: "REST, gRPC và GraphQL nên dùng trong những trường hợp nào?",
    answer: "REST qua HTTP/JSON phổ biến nhất, dễ dùng, cache được qua HTTP, hợp với API công khai. gRPC dùng HTTP/2 và Protobuf: nhanh, có hợp đồng chặt, hỗ trợ streaming, hợp với giao tiếp nội bộ giữa các service. GraphQL cho client tự chọn dữ liệu cần lấy, hợp khi có nhiều loại client với nhu cầu dữ liệu khác nhau.",
    explanation: [
      "gRPC sinh code client và server từ file .proto, có deadline và cancellation tích hợp, payload nhỏ, và quy tắc tương thích ngược rõ ràng (đánh số field). Nhược điểm: trình duyệt không gọi trực tiếp được (cần gRPC-Web hoặc gateway), khó debug bằng curl, và load balancer phải hỗ trợ HTTP/2 ở tầng L7.",
      "GraphQL giảm over-fetching và giảm số round-trip cho app mobile hay frontend phức tạp. Nhưng nó dịch chuyển độ phức tạp về server: N+1 (cần DataLoader), giới hạn độ sâu và chi phí truy vấn để chống DoS, phân quyền theo từng field, và cache HTTP khó hơn.",
      "Không cần chọn một cho tất cả. Mô hình phổ biến là gRPC nội bộ, REST cho đối tác bên ngoài, và GraphQL hoặc BFF (backend-for-frontend) cho các client của chính mình. Điều quan trọng hơn giao thức là hợp đồng API được version, có tài liệu, và được kiểm thử tương thích.",
    ],
    followUps: [
      {
        question: "Vì sao gRPC khó dùng trực tiếp từ trình duyệt?",
        answer: "Trình duyệt không cho JavaScript kiểm soát đủ chi tiết HTTP/2 (trailer, frame) mà gRPC cần. Phải dùng gRPC-Web qua proxy hay Connect protocol, hoặc cung cấp REST hay GraphQL cho client web.",
      },
      {
        question: "GraphQL xử lý N+1 thế nào?",
        answer: "Mỗi resolver lồng nhau có thể gọi DB riêng. DataLoader gom các yêu cầu trong cùng một tick thành một truy vấn theo lô (WHERE id IN ...) và cache trong phạm vi request.",
      },
      {
        question: "REST có cần versioning trong URL không?",
        answer: "Không bắt buộc. Thay đổi tương thích ngược không cần version mới. Khi cần thay đổi phá vỡ, có thể version qua URL (/v2), header, hay media type. URL đơn giản và dễ nhìn thấy nhất, nên phổ biến.",
      },
    ],
  },
  {
    id: "architecture-senior-11",
    level: "senior",
    section: "API & bảo mật",
    topics: ["security", "zero-trust", "mtls"],
    question: "Zero trust thay đổi giả định nào so với mô hình bảo mật theo vành đai mạng? Triển khai nó trong backend thế nào cùng các nguyên tắc least privilege và quản lý secret?",
    answer: "Mô hình truyền thống tin tưởng mọi thứ bên trong vành đai mạng (VPN, mạng nội bộ). Zero trust bỏ giả định đó: mọi request đều phải được xác thực và phân quyền dựa trên danh tính của người dùng, thiết bị và service, bất kể đến từ đâu. Mạng nội bộ cũng bị coi là không đáng tin.",
    explanation: [
      "Lý do: một khi kẻ tấn công vào được bên trong (qua phishing, một server có lỗ hổng, hay nhà cung cấp bị xâm phạm), mô hình vành đai cho phép họ di chuyển ngang (lateral movement) tới mọi service nội bộ không có xác thực. Phần lớn các vụ xâm phạm lớn đều đi theo con đường này.",
      "Triển khai trong backend: mTLS giữa các service với danh tính workload (SPIFFE, service mesh), kiểm tra phân quyền service-to-service (service A chỉ được gọi endpoint X của B), mã hóa mọi kết nối kể cả nội bộ, và truy cập cho con người qua identity-aware proxy thay vì VPN mở toàn bộ mạng.",
      "Zero trust là một hành trình, không phải một sản phẩm mua về. Bắt đầu từ các tài sản quan trọng nhất (DB khách hàng, hệ thống thanh toán), ghi log và giám sát mọi quyết định truy cập, rồi mở rộng dần.",
      "Least privilege là nền tảng đi kèm: mỗi service, người dùng, job, pipeline CI chỉ có đúng quyền tối thiểu cần thiết, trong phạm vi và thời gian tối thiểu. Quyền truy cập production cho con người được cấp tạm thời qua phê duyệt (just-in-time), có audit và tự hết hạn. Secret được giữ trong secret manager, cấp phát qua danh tính workload, và ưu tiên credential ngắn hạn thay vì khóa dài hạn.",
    ],
    followUps: [
      {
        question: "Least privilege áp dụng cụ thể cho database user của ứng dụng thế nào?",
        answer: "Mỗi service có user riêng chỉ có quyền trên bảng của nó, không có quyền DDL khi chạy (migration dùng user khác), luồng chỉ đọc dùng user chỉ đọc. Lộ credential hay bị SQL injection thì phạm vi thiệt hại bị giới hạn.",
      },
      {
        question: "Vì sao secret không nên được quản lý như cấu hình thông thường?",
        answer: "Cấu hình nằm trong repo, file env, log, biến môi trường hiển thị trong công cụ, nơi nhiều người đọc được. Secret cần lưu mã hóa, kiểm soát truy cập, audit, xoay vòng, và không bao giờ nằm trong git. Lộ thì phải thu hồi ngay.",
      },
      {
        question: "Identity-aware proxy thay VPN thế nào?",
        answer: "Thay vì cho cả mạng nội bộ sau khi kết nối VPN, mỗi request tới công cụ nội bộ đi qua proxy kiểm tra danh tính người dùng, trạng thái thiết bị và chính sách cho đúng ứng dụng đó. Lộ một thiết bị không còn đồng nghĩa với vào được toàn bộ mạng.",
      },
    ],
  },
  {
    id: "architecture-senior-18",
    level: "senior",
    section: "API & bảo mật",
    topics: ["security", "threat-modeling", "stride"],
    question: "Threat modeling nên bắt đầu như thế nào cho một tính năng hay hệ thống mới?",
    answer: "Bắt đầu bằng vẽ luồng dữ liệu: các thành phần, dữ liệu đi qua đâu, ranh giới tin cậy (trust boundary) nằm ở đâu, và tài sản nào cần bảo vệ. Sau đó với mỗi ranh giới, hỏi có thể sai ở đâu (dùng STRIDE làm gợi ý), đánh giá rủi ro, rồi chọn biện pháp giảm thiểu.",
    explanation: [
      "Bốn câu hỏi của Adam Shostack: Chúng ta đang xây gì? Điều gì có thể sai? Chúng ta sẽ làm gì với nó? Chúng ta đã làm đủ tốt chưa? Không cần công cụ phức tạp, một buổi 1 giờ với whiteboard cùng kỹ sư và người hiểu nghiệp vụ đã phát hiện được nhiều vấn đề.",
      "STRIDE: Spoofing (giả mạo danh tính), Tampering (sửa dữ liệu), Repudiation (chối bỏ hành động, thiếu audit), Information disclosure (lộ dữ liệu), Denial of service, Elevation of privilege (leo thang quyền). Áp dụng tại từng điểm dữ liệu vượt qua ranh giới tin cậy, như từ internet vào API, hay từ API tới DB.",
      "Làm sớm ở giai đoạn thiết kế, khi chi phí thay đổi còn thấp. Kết quả là danh sách rủi ro có người chịu trách nhiệm và hành động cụ thể. Cập nhật lại khi kiến trúc thay đổi đáng kể. Threat model đặt trong ngăn kéo thì vô dụng.",
    ],
    followUps: [
      {
        question: "Trust boundary là gì?",
        answer: "Ranh giới nơi dữ liệu hay request đi từ vùng có mức tin cậy này sang vùng khác: từ internet vào API, từ API tới database, từ service của bạn tới bên thứ ba, từ người dùng thường tới chức năng admin. Mọi kiểm tra bảo mật quan trọng nằm ở các ranh giới này.",
      },
      {
        question: "Ưu tiên rủi ro sau khi threat modeling thế nào?",
        answer: "Theo khả năng xảy ra và mức độ thiệt hại (ví dụ DREAD hay ma trận đơn giản cao, trung bình, thấp), cùng chi phí giảm thiểu. Sửa trước những rủi ro dễ khai thác với thiệt hại lớn, ghi nhận và chấp nhận có ý thức những rủi ro còn lại.",
      },
      {
        question: "Threat model có nên làm lại khi nào?",
        answer: "Khi kiến trúc thay đổi đáng kể: thêm luồng dữ liệu mới, tích hợp bên thứ ba, mở API công khai, thay đổi mô hình xác thực, hay sau một sự cố bảo mật cho thấy giả định cũ sai.",
      },
    ],
  },
  {
    id: "architecture-senior-04",
    level: "senior",
    section: "API & bảo mật",
    topics: ["multi-tenancy", "isolation", "saas"],
    question: "Thiết kế hệ thống multi-tenant cần quyết định những lớp cô lập (isolation) nào?",
    answer: "Cô lập dữ liệu (DB chung với cột tenant_id, schema riêng, hay DB riêng), cô lập hiệu năng (một tenant không làm chậm tenant khác: quota, rate limit, bulkhead), cô lập bảo mật (không thể truy cập chéo), cô lập sự cố (blast radius), và các yêu cầu tuân thủ (lưu dữ liệu theo vùng, khóa mã hóa riêng).",
    explanation: [
      "DB chung với tenant_id rẻ nhất và dễ vận hành nhất ở quy mô nhiều tenant nhỏ, nhưng một query quên điều kiện tenant là rò rỉ dữ liệu. Cần lưới an toàn như row-level security, repository tự động thêm điều kiện, và test chéo tenant. DB riêng cho cô lập mạnh nhất nhưng chi phí và việc migrate tăng theo số tenant.",
      "Noisy neighbor: một tenant chạy export khổng lồ làm chậm mọi người. Biện pháp: giới hạn theo tenant ở mọi tầng (API, queue, query timeout), tách hàng đợi hoặc worker pool theo cấp tenant, và theo dõi tài nguyên tiêu thụ theo tenant để phát hiện và tính phí.",
      "Mô hình lai thường là đích đến: pool chung cho các tenant nhỏ, hạ tầng riêng (silo hoặc cell) cho các tenant lớn hay có yêu cầu đặc biệt. Thiết kế tenant routing từ đầu (tenant đang nằm ở cell nào) để có thể di chuyển tenant giữa các mô hình mà không phải viết lại hệ thống.",
    ],
    followUps: [
      {
        question: "Tenant routing là gì và vì sao nên thiết kế từ đầu?",
        answer: "Một lớp xác định tenant đang nằm ở cell, database hay shard nào và định tuyến tới đó. Có sẵn từ đầu thì sau này di chuyển tenant lớn sang hạ tầng riêng hay tách cell chỉ là đổi ánh xạ, không phải viết lại hệ thống.",
      },
      {
        question: "Khóa mã hóa riêng theo tenant (BYOK) dùng khi nào?",
        answer: "Khi khách hàng doanh nghiệp yêu cầu kiểm soát khóa của họ, hay cần xóa dữ liệu của một tenant bằng cách hủy khóa. Thường triển khai bằng envelope encryption với KEK riêng theo tenant trong KMS.",
      },
      {
        question: "Đo lường tài nguyên theo tenant có ích gì ngoài tính phí?",
        answer: "Phát hiện noisy neighbor sớm, lập kế hoạch dung lượng, quyết định tenant nào nên được tách riêng, và cung cấp dữ liệu cho khách hàng về mức sử dụng của họ.",
      },
    ],
  },

  // ---------- 7. Vận hành & độ tin cậy ----------
  {
    id: "architecture-middle-09",
    level: "middle",
    section: "Vận hành & độ tin cậy",
    topics: ["observability", "logs", "metrics", "traces"],
    question: "Ba trụ cột của observability (metric, log, trace) mỗi loại trả lời câu hỏi nào? Làm sao liên kết chúng để đi từ cảnh báo tới nguyên nhân gốc nhanh nhất?",
    answer: "Metric (số liệu tổng hợp theo thời gian) trả lời 'có vấn đề không, lớn cỡ nào, xu hướng ra sao', là cơ sở cho cảnh báo và dashboard. Log (sự kiện rời rạc có ngữ cảnh) trả lời 'chuyện gì đã xảy ra với request hay thực thể cụ thể này'. Trace (đường đi của request qua các service) trả lời 'thời gian bị tiêu tốn ở đâu, lỗi bắt nguồn từ bước nào'.",
    explanation: [
      "Quy trình điều tra điển hình: metric báo động (tỉ lệ lỗi tăng), trace chỉ ra service và bước nào bị chậm hay lỗi, rồi log của bước đó cho chi tiết (thông báo lỗi, tham số). Ba loại dữ liệu cần liên kết được với nhau qua trace id và các nhãn chung (service, version, region).",
      "Mỗi loại có đặc điểm chi phí riêng: metric rẻ và lưu được lâu nhưng không chứa chi tiết từng request (cardinality thấp). Log chi tiết nhưng tốn kém khi khối lượng lớn. Trace thường phải lấy mẫu (sampling).",
      "Observability không chỉ là thu thập dữ liệu mà là khả năng trả lời được những câu hỏi chưa biết trước khi sự cố xảy ra. Hãy instrument theo chuẩn mở (OpenTelemetry) để không bị khóa vào một nhà cung cấp.",
    ],
    followUps: [
      {
        question: "Liên kết metric, trace và log với nhau bằng gì?",
        answer: "Trace id xuất hiện trong mọi dòng log (qua MDC hay context), exemplar gắn trace id mẫu vào metric histogram, và các nhãn chung (service, version, môi trường, region) trên cả ba loại dữ liệu. Từ một đỉnh trên dashboard có thể nhảy tới trace rồi tới log.",
      },
      {
        question: "Observability khác monitoring thế nào?",
        answer: "Monitoring kiểm tra những gì bạn đã biết cần theo dõi (dashboard, cảnh báo định sẵn). Observability là khả năng trả lời những câu hỏi chưa biết trước về hành vi của hệ thống, nhờ dữ liệu có đủ ngữ cảnh và chiều để truy vấn linh hoạt.",
      },
      {
        question: "Profiling liên tục có được coi là trụ cột thứ tư không?",
        answer: "Nhiều người coi vậy: continuous profiling cho biết code nào tiêu tốn CPU và bộ nhớ trên production theo thời gian, trả lời câu hỏi 'vì sao service này tốn tài nguyên' mà metric, log, trace không trả lời được.",
      },
    ],
  },
  {
    id: "architecture-middle-10",
    level: "middle",
    section: "Vận hành & độ tin cậy",
    topics: ["deployment", "rollback", "migration"],
    question: "Vì sao rollback code không phải lúc nào cũng rollback được dữ liệu? Thiết kế deploy thế nào để rollback an toàn?",
    answer: "Code mới có thể đã thay đổi schema, ghi dữ liệu theo định dạng mới, gửi event hay gọi hệ thống bên ngoài. Quay về code cũ không hoàn tác được những việc đó, và code cũ có thể không hiểu dữ liệu mới. Hãy tách migration schema khỏi deploy code, giữ tương thích ngược hai chiều, và dùng feature flag.",
    explanation: [
      "Ví dụ: phiên bản mới đổi trạng thái đơn hàng sang một giá trị enum mới, 'PARTIALLY_SHIPPED'. Rollback về code cũ thì code cũ gặp giá trị lạ và crash khi đọc những đơn đó. Sự cố tồi tệ hơn trước khi rollback.",
      "Quy tắc: mỗi phiên bản phải chạy được với schema và dữ liệu của phiên bản liền trước và liền sau (expand-contract). Migration phá hủy (xóa cột, đổi kiểu) chỉ chạy sau khi phiên bản mới đã ổn định một thời gian và chắc chắn không cần rollback nữa.",
      "Feature flag tách deploy khỏi release: code mới được deploy nhưng tắt, bật dần cho một nhóm người dùng, và tắt ngay khi có vấn đề mà không cần rollback. Nhưng flag chỉ hiệu quả nếu đường code cũ vẫn xử lý được dữ liệu mà đường code mới đã tạo ra.",
    ],
    followUps: [
      {
        question: "Làm sao biết một thay đổi có rollback an toàn được không trước khi deploy?",
        answer: "Kiểm tra trong review: thay đổi schema có tương thích với phiên bản trước không, dữ liệu mới ghi ra phiên bản cũ có đọc được không, có gửi event định dạng mới không. Test bằng cách deploy phiên bản mới rồi rollback trên staging với dữ liệu thật.",
      },
      {
        question: "Feature flag có thay được rollback không?",
        answer: "Phần lớn trường hợp là có và nhanh hơn, vì tắt flag không cần deploy. Nhưng chỉ khi đường code cũ vẫn xử lý được dữ liệu mà đường code mới đã tạo ra.",
      },
      {
        question: "Roll forward là gì và khi nào chọn nó thay vì rollback?",
        answer: "Sửa lỗi bằng một bản deploy mới thay vì quay về bản cũ. Chọn khi rollback không an toàn (đã có thay đổi dữ liệu không tương thích ngược) hay khi bản sửa nhỏ và chắc chắn. Cần pipeline đủ nhanh để roll forward kịp thời.",
      },
    ],
  },
  {
    id: "architecture-senior-09",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["slo", "error-budget", "sre"],
    question: "SLI, SLO, SLA khác nhau thế nào? Error budget dẫn dắt quyết định giữa tốc độ phát triển và độ tin cậy ra sao, và cảnh báo theo burn rate hoạt động thế nào?",
    answer: "Error budget là 1 trừ SLO, ví dụ 0,1% request trong 30 ngày được phép thất bại. Còn budget thì team tự tin phát hành nhanh và chấp nhận rủi ro. Cạn budget thì ưu tiên chuyển sang độ tin cậy: tạm dừng tính năng rủi ro, sửa các nguyên nhân gây lỗi, cải thiện test và quy trình deploy.",
    explanation: [
      "SLI là chỉ số đo được từ góc nhìn người dùng, định nghĩa theo tỉ lệ sự kiện tốt trên tổng sự kiện (phần trăm request thành công, phần trăm request dưới 300ms). SLO là mục tiêu nội bộ cho SLI trong một khoảng thời gian (99,9% trong 30 ngày). SLA là cam kết với khách hàng có hậu quả tài chính, thường lỏng hơn SLO để có khoảng an toàn. SLO không nên là 100%.",
      "Error budget bằng 1 trừ SLO. Còn budget thì team tự tin phát hành nhanh. Cạn budget thì chuyển ưu tiên sang độ tin cậy: tạm dừng tính năng rủi ro, sửa nguyên nhân gây lỗi, cải thiện test và quy trình deploy. Nó biến tranh luận cảm tính giữa product và vận hành thành quy tắc dựa trên dữ liệu đã thống nhất trước.",
      "Policy phải được đồng thuận bằng văn bản: tiêu hết 50% budget trong tuần đầu thì làm gì, cạn hẳn thì làm gì, ai có quyền ngoại lệ. Không có policy thì error budget chỉ là một dashboard.",
      "Cảnh báo theo burn rate đa cửa sổ: ví dụ tiêu 2% budget trong 1 giờ (sự cố cấp tính, đánh thức người trực) hay 5% trong 6 giờ (suy giảm âm ỉ, tạo ticket). Cách này vừa nhạy vừa ít nhiễu hơn so với cảnh báo theo ngưỡng CPU hay tỉ lệ lỗi tức thời.",
    ],
    followUps: [
      {
        question: "Chọn SLO ban đầu thế nào khi chưa có kinh nghiệm?",
        answer: "Đo SLI hiện tại trong vài tuần, đặt SLO gần với mức đang đạt được (hơi thấp hơn), rồi điều chỉnh theo phản hồi của người dùng và nghiệp vụ. Đặt quá cao ngay từ đầu khiến budget luôn cạn và mất ý nghĩa.",
      },
      {
        question: "Burn rate 14,4 trong 1 giờ có nghĩa là gì?",
        answer: "Tốc độ tiêu budget gấp 14,4 lần mức đều đặn. Duy trì như vậy thì hết budget 30 ngày trong khoảng 2 ngày, và 1 giờ tiêu khoảng 2% budget. Đây là ngưỡng phổ biến để gửi cảnh báo khẩn.",
      },
      {
        question: "SLO cho hệ thống xử lý bất đồng bộ (pipeline, job) đo thế nào?",
        answer: "Theo độ tươi (dữ liệu được xử lý trong vòng X phút sau khi xảy ra) và độ đúng hay độ đầy đủ (phần trăm bản ghi được xử lý thành công), thay vì latency của request.",
      },
    ],
  },
  {
    id: "architecture-senior-08",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["deployment", "canary", "progressive-delivery"],
    question: "Canary release cần những metric nào để quyết định tiếp tục hay rollback?",
    answer: "So sánh nhóm canary với nhóm baseline chạy cùng thời điểm (không so với hôm qua) trên các SLI chính: tỉ lệ lỗi, latency p50, p95, p99, và saturation (CPU, memory, số lần restart). Thêm metric nghiệp vụ (tỉ lệ checkout thành công, đăng nhập thành công). Quyết định tự động dựa trên ngưỡng đã định trước.",
    explanation: [
      "So sánh cùng thời điểm loại bỏ ảnh hưởng của biến động traffic theo giờ trong ngày. Canary chỉ nhận 5% traffic thì cũng cần đủ request để có ý nghĩa thống kê. Nhóm nhỏ trong thời gian ngắn có thể bỏ sót lỗi chỉ xảy ra ở 0,1% request. Cần chạy đủ lâu và tăng dần: 1%, 5%, 25%, 100%.",
      "Metric kỹ thuật bỏ sót được lỗi logic: code mới trả 200 OK nhưng tính sai giá, hay nút thanh toán không hiện. Metric nghiệp vụ như tỉ lệ chuyển đổi hay số đơn mỗi phút theo phiên bản bắt được loại lỗi này.",
      "Tự động hóa (Argo Rollouts, Flagger, Spinnaker Kayenta) phân tích và rollback mà không cần người theo dõi. Canary không bảo vệ được trước những thay đổi ảnh hưởng toàn cục ngay lập tức, như migration DB hay thay đổi cấu hình dùng chung. Những thứ đó cần cơ chế an toàn riêng.",
    ],
    followUps: [
      {
        question: "Kayenta hay phân tích canary tự động so sánh thế nào?",
        answer: "Lấy metric của nhóm canary và nhóm baseline cùng thời điểm, dùng kiểm định thống kê (như Mann-Whitney) cho từng chỉ số, chấm điểm tổng hợp, rồi tự động tiếp tục hay rollback theo ngưỡng điểm.",
      },
      {
        question: "Vì sao nên có một nhóm baseline riêng thay vì so canary với phiên bản đang chạy chung?",
        answer: "Nhóm đang chạy lâu có trạng thái khác (cache ấm, JIT đã tối ưu, kết nối đã mở) nên so sánh không công bằng. Baseline là vài instance phiên bản cũ được khởi động cùng lúc với canary, điều kiện giống nhau.",
      },
      {
        question: "Canary có phát hiện được lỗi chỉ xảy ra với một phần nhỏ người dùng không?",
        answer: "Khó nếu tỉ lệ đó quá nhỏ so với lượng traffic canary nhận. Cần chạy đủ lâu, chia nhỏ metric theo loại người dùng hay endpoint, và theo dõi metric nghiệp vụ.",
      },
    ],
  },
  {
    id: "architecture-senior-27",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["feature-flag", "release", "technical-debt"],
    question: "Feature flag mang lại gì, và những rủi ro nào cần quản lý?",
    answer: "Feature flag tách deploy khỏi release: bật dần theo nhóm người dùng, A/B test, tắt ngay một tính năng có lỗi (kill switch), và merge code chưa xong vào nhánh chính an toàn. Rủi ro: số tổ hợp trạng thái nhân lên mà không được test, flag cũ không ai dọn thành nợ kỹ thuật, và chính hệ thống flag trở thành điểm lỗi.",
    explanation: [
      "Mỗi flag tạo thêm một nhánh logic. 10 flag độc lập là 1.024 tổ hợp, không thể test hết. Hãy giữ ít flag đang hoạt động, test cả hai trạng thái của flag quan trọng, và tránh flag lồng nhau phụ thuộc lẫn nhau.",
      "Phân loại flag: release flag (ngắn hạn, phải xóa sau khi bật 100%), experiment flag (theo thời gian thử nghiệm), ops flag hay kill switch (dài hạn), permission flag (tính năng theo gói). Đặt ngày hết hạn và người chịu trách nhiệm cho mỗi flag. Đã có những sự cố lớn do một flag cũ bị tái sử dụng với ý nghĩa mới, ví dụ vụ Knight Capital.",
      "Hệ thống flag phải chịu lỗi: SDK cache trạng thái cục bộ và có giá trị mặc định an toàn khi không kết nối được dịch vụ flag. Mọi thay đổi flag trên production phải có audit log, vì bật một flag cũng là một lần 'deploy' có thể gây sự cố.",
    ],
    followUps: [
      {
        question: "Đánh giá feature flag ở client hay ở server?",
        answer: "Ở server an toàn hơn cho logic nhạy cảm (client có thể bị sửa) và giữ thông tin cấu hình kín. Đánh giá ở client hợp với tính năng UI và giảm round-trip, nhưng chỉ gửi giá trị đã tính cho người dùng đó, không gửi cả quy tắc.",
      },
      {
        question: "Kiểm thử code có nhiều feature flag thế nào?",
        answer: "Test các tổ hợp quan trọng (flag bật và tắt cho tính năng đang phát hành), chạy test với cấu hình flag giống production, và giữ số flag đang hoạt động ít để số tổ hợp không bùng nổ.",
      },
      {
        question: "OpenFeature là gì?",
        answer: "Một chuẩn mở (dự án CNCF) định nghĩa API chung để đánh giá feature flag, tách code ứng dụng khỏi nhà cung cấp (LaunchDarkly, Unleash, flagd). Đổi nhà cung cấp mà không phải sửa code ở mọi chỗ dùng flag.",
      },
    ],
  },
  {
    id: "architecture-senior-10",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["disaster-recovery", "multi-region", "active-active"],
    question: "Kiến trúc active-active multi-region có những chi phí ẩn nào?",
    answer: "Ghi dữ liệu ở nhiều region dẫn tới xung đột ghi và nhất quán phức tạp (cần chiến lược giải quyết xung đột hoặc phân vùng quyền ghi). Latency tăng nếu cần đồng bộ giữa các region. Chi phí hạ tầng và truyền dữ liệu giữa region tăng gấp nhiều lần. Mỗi region phải đủ năng lực gánh toàn bộ tải khi region kia sập. Và vận hành, kiểm thử, debug đều phức tạp hơn nhiều.",
    explanation: [
      "Khó nhất là dữ liệu: cùng một tài khoản được cập nhật ở hai region trong cùng một giây thì kết quả là gì? Các lựa chọn: mỗi người dùng có một home region chịu trách nhiệm ghi (phân vùng theo user), dùng CRDT hoặc last-write-wins cho dữ liệu chịu được, hoặc DB đồng thuận toàn cầu (Spanner) và chấp nhận latency ghi cao.",
      "Nếu mỗi region chạy ở 60% công suất lúc bình thường, khi một region sập region còn lại phải gánh 120% và cũng sập theo. Cần dự phòng công suất (mỗi region chỉ chạy ở khoảng 50% hoặc thấp hơn) hoặc autoscale đủ nhanh, cộng với load shedding.",
      "Hãy cân nhắc liệu active-passive (warm standby) có đủ không: đơn giản hơn nhiều, RTO vài phút tới vài chục phút, phù hợp với phần lớn nghiệp vụ. Active-active chỉ đáng khi yêu cầu RTO gần bằng 0 hoặc cần latency thấp cho người dùng toàn cầu.",
    ],
    followUps: [
      {
        question: "Home region theo người dùng giải quyết xung đột ghi thế nào?",
        answer: "Mỗi người dùng có một region chịu trách nhiệm ghi dữ liệu của họ, các region khác chỉ đọc bản sao hay chuyển tiếp lệnh ghi. Không có hai nơi cùng ghi một bản ghi nên không có xung đột, đổi lại latency cao hơn khi người dùng ở xa home region.",
      },
      {
        question: "CRDT là gì và dùng ở đâu?",
        answer: "Conflict-free replicated data type: cấu trúc dữ liệu (counter, set, register) được thiết kế để các bản sao cập nhật độc lập rồi gộp lại luôn cho cùng kết quả, không cần phối hợp. Hợp với giỏ hàng, bộ đếm, cộng tác chỉnh sửa văn bản.",
      },
      {
        question: "Phí truyền dữ liệu giữa region ảnh hưởng thiết kế thế nào?",
        answer: "Truyền dữ liệu giữa region tính phí theo GB và có thể rất lớn với replication liên tục. Chỉ sao chép dữ liệu thực sự cần ở region khác, nén, và tránh các service nói chuyện xuyên region trên đường request nóng.",
      },
    ],
  },
  {
    id: "architecture-senior-21",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["disaster-recovery", "failover", "drills"],
    question: "Khi nào một cơ chế failover mới thực sự đáng tin?",
    answer: "Khi nó được diễn tập thường xuyên trong điều kiện gần thật (game day, hoặc failover thật trên production), có thời gian phục hồi đo được và đạt RTO và RPO mục tiêu, được tự động hóa hoặc có runbook mà người trực bất kỳ làm theo được, và có quy trình failback (quay về) cũng đã được thử.",
    explanation: [
      "Failover chưa từng được thử gần như chắc chắn sẽ hỏng khi cần: DNS TTL quá dài, region dự phòng thiếu quota hay secret, connection pool không tự kết nối lại, dependency cứng vào region cũ, hay chính hệ thống điều khiển failover nằm trong region đã sập.",
      "Kiểm tra các phụ thuộc ẩn: hệ thống xác thực, DNS, secret manager, pipeline CI/CD, công cụ giám sát. Tất cả có hoạt động được khi region chính sập không? Người trực có truy cập được dashboard và runbook không?",
      "Đo và ghi lại mỗi lần diễn tập: mất bao lâu, mất bao nhiêu dữ liệu, bước nào thủ công, cái gì hỏng. Xử lý các phát hiện như bug có mức ưu tiên cao. Độ tin cậy của failover giảm dần theo thời gian không diễn tập, vì hệ thống luôn thay đổi.",
    ],
    followUps: [
      {
        question: "Game day là gì?",
        answer: "Một buổi diễn tập có kế hoạch, trong đó team chủ động gây sự cố (tắt một region, làm hỏng một dependency) trong môi trường thật hay gần thật, rồi thực hiện quy trình ứng phó và đo kết quả. Mục tiêu là tìm điểm yếu trước khi sự cố thật xảy ra.",
      },
      {
        question: "Failback (quay về hệ thống chính) có khó hơn failover không?",
        answer: "Thường khó hơn, vì phải đồng bộ lại dữ liệu đã ghi ở hệ thống dự phòng về hệ thống chính, và lại một lần chuyển traffic. Ít được diễn tập nên dễ có lỗi. Quy trình failback phải được viết và diễn tập như failover.",
      },
      {
        question: "Phụ thuộc ẩn nào hay làm failover thất bại?",
        answer: "Hệ thống xác thực và DNS chỉ chạy ở region chính, secret hay cấu hình chưa được sao chép, quota của region dự phòng không đủ, công cụ deploy và giám sát cũng nằm ở region đã sập, và chứng chỉ TLS chỉ cấp cho tên miền của region chính.",
      },
    ],
  },
  {
    id: "architecture-senior-19",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["chaos-engineering", "reliability"],
    question: "Chaos engineering mang lại giá trị khi nào? Làm sao thực hiện an toàn?",
    answer: "Khi hệ thống đã có observability đủ tốt để thấy tác động, có các cơ chế resilience cần kiểm chứng (timeout, retry, failover), và đội ngũ sẵn sàng sửa những gì phát hiện được. Thực hiện an toàn bằng giả thuyết rõ ràng, phạm vi nhỏ, điều kiện dừng tự động, và mở rộng dần từ staging lên production.",
    explanation: [
      "Mỗi thí nghiệm là một giả thuyết khoa học: 'Nếu một instance Redis chết, latency p99 của API vẫn dưới 500ms nhờ fallback về DB.' Chạy thí nghiệm, quan sát, và so sánh. Nếu giả thuyết sai, bạn vừa tìm ra lỗi trong một lúc có kiểm soát thay vì lúc 3 giờ sáng.",
      "Bắt đầu nhỏ: một instance, một phần trăm nhỏ traffic, trong giờ làm việc có người theo dõi, với nút dừng khẩn cấp và tự động dừng khi SLO bị vi phạm. Các loại lỗi cần thử: kill instance, tăng latency mạng, mất kết nối tới dependency, đầy đĩa, đồng hồ lệch.",
      "Không có giá trị khi hệ thống chưa có những biện pháp cơ bản: chưa có timeout thì inject latency chỉ chứng minh điều đã biết. Kết quả quan trọng nhất là danh sách cải thiện được thực hiện, không phải số thí nghiệm đã chạy.",
    ],
    followUps: [
      {
        question: "Blast radius trong chaos experiment kiểm soát thế nào?",
        answer: "Bắt đầu với một instance hay một phần trăm nhỏ traffic, ở môi trường staging trước, có điều kiện dừng tự động (SLO bị vi phạm thì dừng ngay), và mở rộng dần khi đã tự tin.",
      },
      {
        question: "Công cụ chaos engineering phổ biến là gì?",
        answer: "Chaos Mesh và LitmusChaos cho Kubernetes, AWS Fault Injection Service, Gremlin (thương mại), và Toxiproxy để mô phỏng lỗi mạng giữa ứng dụng và dependency trong môi trường test.",
      },
      {
        question: "Kết quả của một chaos experiment thành công trông thế nào?",
        answer: "Một danh sách phát hiện có hành động: cấu hình timeout còn thiếu, cảnh báo không kích hoạt, runbook sai, fallback không hoạt động. Mỗi phát hiện được sửa và thí nghiệm được chạy lại để xác nhận.",
      },
    ],
  },
  {
    id: "architecture-senior-14",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["incident-response", "runbook", "on-call"],
    question: "Một runbook tốt khác một checklist chung chung ở điểm nào?",
    answer: "Runbook tốt gắn với một cảnh báo hay tình huống cụ thể. Nó nêu triệu chứng và tác động lên người dùng, các bước chẩn đoán kèm lệnh hoặc link dashboard chính xác, các hành động giảm thiểu an toàn theo thứ tự ưu tiên, điều kiện để escalate và tới ai, và được kiểm chứng lại sau mỗi lần sử dụng.",
    explanation: [
      "Checklist chung chung kiểu 'kiểm tra log, kiểm tra DB, restart nếu cần' không giúp người trực lúc 3 giờ sáng chưa từng làm việc với service đó. Runbook tốt cho phép một người có năng lực nhưng không quen hệ thống giảm thiểu được sự cố trong 15 phút đầu.",
      "Mỗi cảnh báo nên link thẳng tới runbook của nó. Nếu không viết được runbook cho một cảnh báo, nghĩa là không có hành động nào để làm, thì có lẽ cảnh báo đó không nên đánh thức ai.",
      "Các bước lặp lại nên được tự động hóa dần thành script hay nút bấm, rồi thành tự phục hồi. Ghi rõ hành động nào an toàn, hành động nào có rủi ro (failover DB, xóa queue) cần phê duyệt. Sau mỗi incident, cập nhật runbook với những gì đã học được.",
    ],
    followUps: [
      {
        question: "Runbook nên được lưu ở đâu?",
        answer: "Ở nơi người trực truy cập được ngay cả khi hệ thống chính gặp sự cố (không chỉ trong wiki chạy trên cùng hạ tầng), và link trực tiếp từ cảnh báo tới đúng runbook.",
      },
      {
        question: "Làm sao giữ runbook không bị lỗi thời?",
        answer: "Cập nhật sau mỗi lần sử dụng hay sau mỗi incident, ghi ngày xem xét gần nhất và người chịu trách nhiệm, diễn tập định kỳ, và tự động hóa các bước để chính script trở thành tài liệu sống.",
      },
      {
        question: "Khi nào một bước trong runbook nên được tự động hóa?",
        answer: "Khi nó được thực hiện thường xuyên, các bước rõ ràng và an toàn, và việc làm thủ công dễ sai hay chậm. Bắt đầu bằng script được người trực chạy, rồi tiến tới tự phục hồi khi đã tin cậy.",
      },
    ],
  },
  {
    id: "architecture-senior-13",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["data-retention", "privacy", "gdpr"],
    question: "Kiến trúc data retention cần bao gồm những gì ngoài một job xóa dữ liệu định kỳ?",
    answer: "Một bản đồ dữ liệu biết dữ liệu cá nhân nằm ở đâu: DB chính, replica, cache, search index, data warehouse, log, backup, hệ thống bên thứ ba. Chính sách thời hạn lưu cho từng loại theo yêu cầu pháp lý và nghiệp vụ. Cơ chế xóa lan truyền tới mọi bản sao. Xử lý riêng cho backup. Và bằng chứng (audit) rằng việc xóa đã thực sự diễn ra.",
    explanation: [
      "Xóa một user trong DB chính nhưng dữ liệu vẫn còn trong Elasticsearch, trong warehouse phân tích, trong log ứng dụng, và trong email marketing là không tuân thủ. Hãy phát sự kiện 'user deleted' để mọi hệ thống chủ sở hữu dữ liệu tự xóa và xác nhận lại.",
      "Backup bất biến không xóa được từng bản ghi. Giải pháp: thời hạn giữ backup ngắn hơn hoặc bằng thời hạn cam kết xóa, hoặc crypto-shredding (mã hóa dữ liệu mỗi user bằng một khóa riêng, xóa khóa là dữ liệu trong mọi bản sao trở nên vô dụng).",
      "Thiết kế từ đầu (privacy by design): thu thập tối thiểu, tách dữ liệu định danh khỏi dữ liệu hành vi (pseudonymization), log không chứa PII. Retention còn giảm chi phí lưu trữ và giảm thiệt hại khi bị xâm phạm, vì dữ liệu không còn tồn tại thì không thể bị lộ.",
    ],
    followUps: [
      {
        question: "Data map (bản đồ dữ liệu) gồm những gì?",
        answer: "Danh sách mọi nơi lưu dữ liệu cá nhân (DB, cache, search, warehouse, log, backup, bên thứ ba), loại dữ liệu, mục đích, thời hạn lưu, người chịu trách nhiệm, và cách xóa. Đây là cơ sở cho mọi yêu cầu tuân thủ.",
      },
      {
        question: "Yêu cầu xóa dữ liệu của người dùng được lan truyền thế nào?",
        answer: "Phát sự kiện 'user deleted' cho mọi hệ thống sở hữu dữ liệu, mỗi hệ thống tự xóa hay ẩn danh hóa và xác nhận lại, kèm theo dõi trạng thái hoàn thành và hạn chót theo quy định.",
      },
      {
        question: "Ẩn danh hóa dữ liệu phân tích thay vì xóa có được không?",
        answer: "Có thể, nếu ẩn danh hóa thật sự (không thể định danh lại một cách hợp lý). Chỉ thay tên bằng mã giả (pseudonymization) vẫn là dữ liệu cá nhân theo GDPR.",
      },
    ],
  },
  {
    id: "architecture-senior-12",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["cost", "capacity-planning", "finops"],
    question: "Vì sao tối ưu chi phí cloud không nên chỉ nhìn vào đơn giá tài nguyên?",
    answer: "Vì tổng chi phí là đơn giá nhân với lượng sử dụng, cộng các khoản ẩn. Lượng sử dụng phụ thuộc vào kiến trúc: tài nguyên chạy không tải, dữ liệu truyền giữa các vùng, log và metric không giới hạn, storage không có vòng đời. Tiết kiệm 20% đơn giá nhờ reserved instance không bằng tắt 50% tài nguyên không cần thiết.",
    explanation: [
      "Những khoản thường bị bỏ qua: phí truyền dữ liệu (giữa AZ, giữa region, ra internet), NAT gateway, chi phí log và observability (có thể ngang chi phí compute), snapshot và volume bị bỏ quên, môi trường dev và staging chạy 24/7.",
      "Chi phí còn phải được cân với giá trị: chi phí mỗi request, mỗi đơn hàng, mỗi khách hàng. Hạ tầng tăng 30% khi doanh thu tăng 100% là đang hiệu quả hơn. Đơn giá kỹ sư cũng là chi phí: một tối ưu tiết kiệm 200 USD mỗi tháng nhưng tốn hai tuần phát triển và tăng độ phức tạp là lỗ.",
      "Các đòn bẩy lớn thường đến từ kiến trúc: right-size instance theo mức sử dụng thực tế, autoscale và tắt môi trường không dùng, spot instance cho workload chịu gián đoạn được, cache để giảm truy vấn đắt, và vòng đời lưu trữ (chuyển dữ liệu cũ sang lớp lưu trữ rẻ hơn).",
    ],
    followUps: [
      {
        question: "Unit economics trong tối ưu chi phí là gì?",
        answer: "Đo chi phí hạ tầng trên mỗi đơn vị nghiệp vụ (mỗi đơn hàng, mỗi người dùng hoạt động, mỗi GB xử lý). Chi phí tổng tăng nhưng chi phí mỗi đơn vị giảm nghĩa là hệ thống đang hiệu quả hơn khi tăng trưởng.",
      },
      {
        question: "Chi phí của observability có thể lớn tới mức nào và kiểm soát ra sao?",
        answer: "Log, metric cardinality cao và trace không lấy mẫu có thể ngang hay vượt chi phí compute. Kiểm soát bằng mức log hợp lý, lấy mẫu, giới hạn label, thời hạn lưu theo loại dữ liệu, và theo dõi chi phí observability theo từng service.",
      },
      {
        question: "Khi nào tối ưu chi phí không đáng làm?",
        answer: "Khi chi phí công sức kỹ sư lớn hơn khoản tiết kiệm trong thời gian hợp lý, khi làm tăng rủi ro vận hành hay độ phức tạp đáng kể, hay khi sản phẩm đang ở giai đoạn cần tốc độ hơn hiệu quả.",
      },
    ],
  },
  {
    id: "architecture-senior-22",
    level: "senior",
    section: "Vận hành & độ tin cậy",
    topics: ["cost", "finops", "tagging"],
    question: "Phân bổ chi phí (cost allocation) đáng tin cậy cần những gì?",
    answer: "Một bộ tag bắt buộc và nhất quán cho mọi tài nguyên (team hoặc owner, service, môi trường, cost center), được áp dụng tự động qua infrastructure as code và kiểm tra bằng policy (chặn tạo tài nguyên thiếu tag). Cộng với chiến lược phân bổ chi phí dùng chung (cluster Kubernetes, DB dùng chung, network) theo mức sử dụng thực tế.",
    explanation: [
      "Không có tag thì hóa đơn chỉ cho biết 'EC2 tốn 80.000 USD' mà không ai biết của team nào, nên không ai chịu trách nhiệm tối ưu. Tag phải được đặt khi tạo (Terraform default_tags) chứ không phải gắn thủ công sau. Bật chặn bằng SCP hoặc Azure Policy cho tài nguyên thiếu tag.",
      "Tài nguyên dùng chung là phần khó nhất: một cluster Kubernetes chạy 40 service. Cần công cụ phân bổ theo mức request hay sử dụng thực tế của từng namespace (Kubecost, OpenCost). Một số chi phí như network hay support có thể phân bổ theo tỉ lệ, nhưng phải thống nhất quy tắc minh bạch.",
      "Mục tiêu cuối cùng là showback hoặc chargeback: mỗi team thấy chi phí của mình hằng tuần, có ngân sách và cảnh báo khi vượt. Khi kỹ sư thấy được chi phí của quyết định thiết kế, hành vi sẽ tự thay đổi.",
    ],
    followUps: [
      {
        question: "Showback khác chargeback thế nào?",
        answer: "Showback cho các team thấy chi phí của họ để nâng cao nhận thức, không trừ vào ngân sách. Chargeback thực sự tính chi phí vào ngân sách của team hay bộ phận. Thường bắt đầu bằng showback trước.",
      },
      {
        question: "Bắt buộc tag tài nguyên bằng cách nào?",
        answer: "Đặt tag mặc định trong infrastructure as code (default_tags của Terraform provider), dùng chính sách của cloud (SCP, Azure Policy, tag policy) để từ chối tạo tài nguyên thiếu tag, và báo cáo định kỳ các tài nguyên chưa có tag.",
      },
      {
        question: "Phân bổ chi phí của tài nguyên dùng chung như cluster Kubernetes thế nào?",
        answer: "Theo request tài nguyên (hay mức sử dụng thực tế) của từng namespace hay workload, dùng công cụ như Kubecost hay OpenCost. Chi phí nhàn rỗi của cluster phân bổ theo tỉ lệ hay để cho team nền tảng chịu.",
      },
    ],
  },

  // ---------- 8. Case study thiết kế ----------
  {
    id: "architecture-middle-34",
    level: "middle",
    section: "Case study thiết kế",
    topics: ["notification-system", "fan-out", "multi-channel", "case-study"],
    question: "Thiết kế hệ thống gửi thông báo đa kênh (push, email, SMS, in-app) cho một ứng dụng có 10 triệu người dùng: kiến trúc, tùy chọn của người dùng, giới hạn tần suất, retry với nhà cung cấp, và tránh gửi trùng.",
    answer: "Các service nghiệp vụ phát event (OrderShipped) hay gọi API notification. Notification service tra template và tùy chọn của người dùng (kênh nào, giờ im lặng, ngôn ngữ), áp dụng giới hạn tần suất, rồi đẩy vào hàng đợi riêng theo kênh. Worker của từng kênh gọi nhà cung cấp (APNs/FCM, email provider, SMS gateway) với retry, backoff, và idempotency theo notification id. Trạng thái gửi được lưu để theo dõi, và phản hồi từ nhà cung cấp (bounce, token hết hạn) được xử lý để dọn dữ liệu.",
    explanation: [
      "Tách hàng đợi theo kênh và theo mức ưu tiên: OTP hay cảnh báo bảo mật không được kẹt sau một đợt email marketing 10 triệu người. Mỗi kênh có giới hạn tốc độ riêng theo hạn mức của nhà cung cấp, và worker scale độc lập.",
      "Tránh gửi trùng: mỗi thông báo có id xác định (dẫn xuất từ event id và người nhận), worker kiểm tra và ghi trạng thái gửi trước khi gọi nhà cung cấp, và truyền idempotency key nếu nhà cung cấp hỗ trợ. Hàng đợi at-least-once nên trùng là chắc chắn sẽ xảy ra nếu không xử lý.",
      "Tôn trọng người dùng: tùy chọn theo loại thông báo và kênh, giờ im lặng theo múi giờ của người dùng, gộp nhiều thông báo nhỏ thành bản tóm tắt (digest), giới hạn số thông báo mỗi ngày. Thông báo quá nhiều khiến người dùng tắt hết, và nhà cung cấp email có thể chặn domain của bạn khi tỉ lệ đánh dấu spam cao.",
      "Gửi hàng loạt (marketing tới 10 triệu người): không tạo 10 triệu message cùng lúc vào hàng đợi chính. Dùng job chia lô theo phân đoạn người dùng, đẩy dần với tốc độ có kiểm soát, theo dõi tỉ lệ lỗi để dừng sớm khi có vấn đề với template hay nhà cung cấp.",
    ],
    followUps: [
      {
        question: "Xử lý device token push hết hạn thế nào?",
        answer: "APNs và FCM trả lỗi cho token không còn hợp lệ (ứng dụng đã gỡ, token đã đổi). Worker nhận lỗi đó thì đánh dấu hay xóa token, để không tiếp tục gửi vào token chết và không bị nhà cung cấp hạn chế.",
      },
      {
        question: "Thông báo in-app (chuông trong ứng dụng) lưu thế nào?",
        answer: "Lưu trong bảng thông báo theo người dùng (hay kho phù hợp với tải ghi lớn), có trạng thái đã đọc, phân trang theo thời gian, và đẩy realtime qua WebSocket hay SSE khi người dùng đang online. Dọn thông báo cũ theo chính sách lưu trữ.",
      },
      {
        question: "Có nên dùng nhiều nhà cung cấp SMS hay email không?",
        answer: "Với kênh quan trọng (OTP), có nhà cung cấp dự phòng và cơ chế tự chuyển khi nhà cung cấp chính lỗi hay chậm giúp tăng độ tin cậy. Đổi lại phải trừu tượng hóa giao diện và theo dõi chất lượng giao nhận của từng bên.",
      },
    ],
  },
  {
    id: "architecture-senior-30",
    level: "senior",
    section: "Case study thiết kế",
    topics: ["url-shortener", "id-generation", "caching", "case-study"],
    question: "Thiết kế dịch vụ rút gọn URL (như bit.ly) phục vụ 100 triệu link mới mỗi tháng và lượt đọc gấp 100 lần lượt ghi: sinh mã ngắn, lưu trữ, chuyển hướng với độ trễ thấp, thống kê lượt click, và chống lạm dụng.",
    answer: "Ước lượng: khoảng 40 link mới mỗi giây, khoảng 4.000 lượt chuyển hướng mỗi giây trung bình (cao hơn nhiều lúc đỉnh), vài TB dữ liệu sau vài năm. Sinh mã bằng bộ đếm phân tán (khối id cấp trước cho mỗi instance) mã hóa base62, 7 ký tự đủ cho khoảng 3.500 tỉ mã, hoặc mã ngẫu nhiên kèm kiểm tra trùng. Lưu ánh xạ mã sang URL trong kho key-value có thể scale (hay DB quan hệ với khóa chính là mã). Đường đọc đi qua cache (CDN và Redis) vì dữ liệu gần như bất biến. Thống kê click ghi bất đồng bộ qua hàng đợi vào kho phân tích. Chống lạm dụng bằng rate limit, quét URL độc hại, và cơ chế báo cáo.",
    explanation: [
      "Sinh mã: hash URL (MD5 rồi lấy 7 ký tự) gây trùng và cần kiểm tra. Bộ đếm toàn cục là điểm nghẽn, nên mỗi instance lấy trước một khối id (ví dụ 1.000 id) từ DB hay ZooKeeper rồi cấp dần trong bộ nhớ. Id tuần tự làm mã đoán được (dò link riêng tư), có thể xáo trộn bằng một hoán vị song ánh (mã hóa khối) trước khi base62.",
      "Đường đọc là phần quan trọng nhất: link phổ biến được cache ở CDN với 301 (trình duyệt tự cache, giảm tải nhưng mất thống kê) hay 302 (mọi lượt đi qua server, giữ được thống kê). Chọn 302 nếu thống kê là sản phẩm. Redis giữ các mã nóng, DB chỉ nhận cache miss.",
      "Thống kê: không cập nhật bộ đếm trong DB ở mỗi lượt click (hot row với link viral). Ghi event click vào Kafka, xử lý theo lô hay stream để tổng hợp theo link, theo ngày, theo quốc gia, lưu vào kho phân tích (ClickHouse). Chấp nhận thống kê trễ vài giây tới vài phút.",
      "Các vấn đề đáng nói thêm: link tùy chỉnh (alias) cần kiểm tra trùng bằng unique constraint, link hết hạn, xóa link vi phạm nhanh (cần invalidate cả CDN), và link tới trang lừa đảo là rủi ro lớn nhất về uy tín của dịch vụ.",
    ],
    followUps: [
      {
        question: "Vì sao 7 ký tự base62 là đủ?",
        answer: "62^7 khoảng 3,5 nghìn tỉ mã. Với 100 triệu link mỗi tháng (1,2 tỉ mỗi năm), đủ dùng hàng nghìn năm. 6 ký tự (khoảng 57 tỉ) cũng đủ vài chục năm.",
      },
      {
        question: "Cùng một URL dài được rút gọn nhiều lần thì trả cùng mã hay mã mới?",
        answer: "Tùy sản phẩm: trả cùng mã tiết kiệm lưu trữ nhưng cần index theo URL dài (hay hash của nó) và làm thống kê của các người dùng khác nhau trộn lẫn. Hầu hết dịch vụ tạo mã mới cho mỗi người dùng để thống kê riêng.",
      },
      {
        question: "Lưu trữ dùng SQL hay NoSQL?",
        answer: "Mẫu truy cập là tra cứu theo khóa, rất đơn giản, nên kho key-value (DynamoDB, Cassandra) scale dễ. Nhưng PostgreSQL với khóa chính là mã cũng phục vụ tốt khối lượng này kèm cache, và có thêm ràng buộc cho alias. Chọn theo năng lực vận hành của đội.",
      },
    ],
  },
  {
    id: "architecture-senior-31",
    level: "senior",
    section: "Case study thiết kế",
    topics: ["news-feed", "fan-out", "timeline", "case-study"],
    question: "Thiết kế news feed cho mạng xã hội: người dùng theo dõi nhau, mở ứng dụng thấy bài viết mới nhất của những người mình theo dõi. So sánh fan-out on write và fan-out on read, xử lý tài khoản có hàng chục triệu người theo dõi, và xếp hạng.",
    answer: "Fan-out on write (push): khi một người đăng bài, ghi id bài vào timeline đã tính sẵn của mọi người theo dõi (trong Redis hay kho riêng). Đọc feed cực nhanh, nhưng ghi tốn kém với người có nhiều người theo dõi. Fan-out on read (pull): khi đọc thì lấy bài mới của mọi người mình theo dõi rồi gộp, nên ghi rẻ nhưng đọc tốn kém. Thực tế dùng kết hợp: push cho tài khoản thường, pull cho tài khoản nổi tiếng và gộp lúc đọc. Xếp hạng chạy trên tập ứng viên đã lấy được, kèm cache và phân trang bằng cursor.",
    explanation: [
      "Với push, một người nổi tiếng có 50 triệu người theo dõi đăng bài là 50 triệu lượt ghi, kéo dài nhiều phút và chiếm tài nguyên. Vì vậy tài khoản vượt ngưỡng người theo dõi không được push. Bài của họ được lấy lúc đọc và gộp với timeline đã tính sẵn.",
      "Timeline đã tính sẵn chỉ lưu id bài viết (không lưu nội dung) và giới hạn độ dài (vài trăm bài gần nhất), nội dung được nạp theo lô từ cache bài viết khi hiển thị. Không cần tính timeline cho người dùng không hoạt động, mà tính lại khi họ quay lại.",
      "Xếp hạng: lấy tập ứng viên (vài trăm bài từ timeline và nguồn khác như gợi ý), tính điểm bằng mô hình (mức tương tác, độ mới, quan hệ), sắp xếp và cắt trang. Kết quả có thể cache ngắn hạn theo người dùng. Phân trang bằng cursor gắn với snapshot của danh sách đã xếp hạng để tránh trùng và sót khi feed thay đổi.",
      "Các vấn đề khác: xóa hay chỉnh sửa bài viết phải được phản ánh (lọc khi hiển thị thay vì xóa khỏi mọi timeline), quyền riêng tư (bài chỉ cho bạn bè, người bị chặn), và bài mới xuất hiện realtime qua kết nối đẩy cho người đang online.",
    ],
    followUps: [
      {
        question: "Ngưỡng để coi một tài khoản là 'nổi tiếng' chọn thế nào?",
        answer: "Dựa trên chi phí fan-out chấp nhận được và độ trễ mục tiêu để bài xuất hiện, ví dụ vài chục nghìn tới vài trăm nghìn người theo dõi. Điều chỉnh theo dữ liệu thực tế. Có thể áp dụng động theo tải hiện tại.",
      },
      {
        question: "Hủy theo dõi một người thì timeline đã tính sẵn xử lý thế nào?",
        answer: "Không cần xóa ngay mọi bài của họ khỏi timeline: lọc theo danh sách đang theo dõi khi hiển thị, và các bài cũ sẽ trôi khỏi timeline dần. Có thể chạy job dọn dẹp nền nếu cần.",
      },
      {
        question: "Lưu đồ thị theo dõi (ai theo dõi ai) thế nào?",
        answer: "Hai bảng hay hai index: theo người theo dõi (following) và theo người được theo dõi (followers), phân vùng theo user id. Danh sách followers của tài khoản lớn rất dài nên cần phân trang và có thể lưu ở kho riêng tối ưu cho việc duyệt.",
      },
    ],
  },
  {
    id: "architecture-senior-32",
    level: "senior",
    section: "Case study thiết kế",
    topics: ["chat", "websocket", "message-ordering", "presence", "case-study"],
    question: "Thiết kế hệ thống chat realtime (1-1 và nhóm) cho hàng triệu người dùng đồng thời: kết nối, định tuyến tin nhắn tới đúng người nhận, thứ tự tin nhắn, đảm bảo không mất tin, đồng bộ nhiều thiết bị, và trạng thái online.",
    answer: "Client giữ kết nối WebSocket tới một gateway. Một registry (Redis) ghi người dùng nào đang kết nối ở gateway nào. Khi gửi, message được ghi bền vững vào kho (theo conversation, có số thứ tự tăng dần do server cấp cho mỗi conversation) rồi mới chuyển tới gateway của người nhận qua pub/sub hay hàng đợi. Người nhận offline thì nhận push notification và đồng bộ lại khi kết nối. Client theo dõi số thứ tự cuối cùng đã nhận cho mỗi conversation để lấy bù các tin bị lỡ, nên tin không mất và đúng thứ tự. Trạng thái online dùng heartbeat với TTL.",
    explanation: [
      "Thứ tự: không dùng timestamp của client (đồng hồ lệch). Server cấp sequence tăng dần trong mỗi conversation (một partition hay một leader cho mỗi conversation). Client sắp theo sequence và phát hiện khoảng trống để yêu cầu lấy bù. Gửi có client message id để server loại bỏ tin trùng khi client gửi lại do mất mạng.",
      "Không mất tin: tin chỉ được xác nhận cho người gửi sau khi đã ghi bền vững. Việc đẩy realtime chỉ là tối ưu. Nguồn sự thật là kho tin nhắn, và mọi thiết bị đồng bộ bằng cách hỏi 'các tin sau sequence X'. Nhờ vậy đa thiết bị và kết nối lại đều dùng chung một cơ chế.",
      "Nhóm lớn: gửi một tin vào nhóm 10.000 người không nên tạo 10.000 bản sao. Lưu một bản theo conversation, fan-out chỉ là thông báo tới các gateway có thành viên đang online. Read receipt cho nhóm lớn thường chỉ lưu dạng tổng hợp hay vị trí đã đọc tới đâu của từng người.",
      "Vận hành kết nối dài hạn: mỗi gateway giữ hàng trăm nghìn kết nối, nên deploy hay gateway chết làm hàng loạt client kết nối lại cùng lúc. Client reconnect với backoff có jitter. Load balancer cân bằng theo kết nối. Trạng thái online dùng heartbeat định kỳ kèm TTL, và chỉ phát thay đổi trạng thái tới những người đang xem để tránh bão sự kiện.",
    ],
    followUps: [
      {
        question: "Lưu tin nhắn ở kho nào phù hợp?",
        answer: "Mẫu truy cập là ghi nối thêm và đọc theo conversation theo thứ tự thời gian, nên kho dạng wide-column (Cassandra, ScyllaDB, HBase) với khóa phân vùng là conversation id và khóa sắp xếp là sequence rất phù hợp. Cần chú ý conversation quá lớn làm phân vùng to, có thể chia theo khoảng thời gian.",
      },
      {
        question: "Mã hóa đầu cuối (end-to-end) thay đổi thiết kế thế nào?",
        answer: "Server chỉ lưu và chuyển tiếp bản mã, không đọc được nội dung, nên không tìm kiếm hay lọc nội dung ở server được. Cần hạ tầng phân phối khóa công khai, xử lý đa thiết bị (mỗi thiết bị một khóa), và nhóm cần giao thức như Signal hay MLS.",
      },
      {
        question: "Hiển thị 'đang nhập...' có cần lưu bền vững không?",
        answer: "Không. Đó là tín hiệu tạm thời, gửi qua kênh realtime không đảm bảo, có TTL ngắn, mất cũng không sao. Không ghi vào kho tin nhắn và không cần đồng bộ khi kết nối lại.",
      },
    ],
  },
  {
    id: "architecture-senior-33",
    level: "senior",
    section: "Case study thiết kế",
    topics: ["payments", "ledger", "double-entry", "reconciliation", "case-study"],
    question: "Thiết kế hệ thống thanh toán và sổ cái (ledger) cho một ví điện tử: chuyển tiền giữa người dùng, nạp và rút qua ngân hàng, đảm bảo không mất hay tạo ra tiền, xử lý lỗi và timeout với bên thứ ba, và đối soát.",
    answer: "Sổ cái theo nguyên tắc kế toán kép (double-entry): mỗi giao dịch là một tập bút toán ghi nợ và ghi có có tổng bằng 0, bất biến, chỉ ghi nối thêm. Số dư là tổng các bút toán (có thể kèm bảng số dư được cập nhật cùng transaction). Chuyển tiền nội bộ là một transaction DB nguyên tử với kiểm tra số dư và khóa hay điều kiện. Giao dịch với ngân hàng là quy trình nhiều bước có trạng thái (khởi tạo, đang xử lý, thành công, thất bại), dùng idempotency key với ngân hàng, coi timeout là 'chưa biết', và hỏi lại trạng thái. Đối soát hằng ngày với sao kê của ngân hàng để phát hiện chênh lệch.",
    explanation: [
      "Kế toán kép bảo vệ khỏi việc 'tạo ra tiền': mọi thay đổi số dư của một tài khoản phải có thay đổi đối ứng ở tài khoản khác (kể cả tài khoản hệ thống như 'tiền đang chờ từ ngân hàng', 'phí'). Tổng toàn sổ cái luôn bằng 0, và kiểm tra bất biến này định kỳ là cách phát hiện lỗi sớm.",
      "Không bao giờ UPDATE hay DELETE bút toán. Sửa sai bằng bút toán đảo ngược. Lưu số tiền bằng số nguyên theo đơn vị nhỏ nhất kèm mã tiền tệ. Mỗi giao dịch có idempotency key duy nhất do bên khởi tạo cung cấp, để retry không bao giờ ghi hai lần.",
      "Với ngân hàng hay cổng thanh toán: timeout không có nghĩa thất bại. Ghi trạng thái 'đang xử lý' và giữ tiền (chuyển sang tài khoản tạm giữ) trước khi gọi, gọi với idempotency key, và nếu không có kết quả rõ ràng thì hỏi lại trạng thái hay chờ webhook. Chỉ ghi bút toán cuối cùng (hoàn tiền tạm giữ hay chuyển đi) khi đã biết chắc kết quả.",
      "Đối soát: so khớp từng giao dịch trong sổ cái với sao kê hay file đối soát của ngân hàng hằng ngày, phân loại chênh lệch (có ở mình không có ở ngân hàng, ngược lại, khác số tiền), và xử lý qua quy trình có người duyệt. Chênh lệch là bình thường với hệ thống tiền thật, nên công cụ đối soát là thành phần cốt lõi chứ không phải phụ trợ.",
    ],
    example: String.raw`-- Chuyển 100.000đ từ A sang B (một giao dịch, tổng bút toán = 0)
BEGIN;
INSERT INTO transactions (id, idempotency_key, type, created_at)
VALUES ('tx_81', 'client-req-5521', 'transfer', now());     -- unique(idempotency_key)

UPDATE balances SET amount = amount - 100000, version = version + 1
WHERE account_id = 'A' AND amount >= 100000;                -- 0 hàng => không đủ tiền, ROLLBACK

UPDATE balances SET amount = amount + 100000, version = version + 1
WHERE account_id = 'B';

INSERT INTO entries (transaction_id, account_id, amount) VALUES
  ('tx_81', 'A', -100000),
  ('tx_81', 'B',  100000);
COMMIT;`,
    followUps: [
      {
        question: "Vì sao cần cả bảng bút toán lẫn bảng số dư?",
        answer: "Bút toán là nguồn sự thật bất biến để kiểm toán và tính lại. Bảng số dư cho phép kiểm tra số dư nhanh khi chuyển tiền mà không phải cộng hàng triệu bút toán. Cả hai được cập nhật trong cùng transaction, và job kiểm tra định kỳ đảm bảo chúng khớp nhau.",
      },
      {
        question: "Tài khoản hệ thống phổ biến trong sổ cái là gì?",
        answer: "Tiền đang chờ về từ ngân hàng, tiền đang chuyển ra ngân hàng, phí thu được, tiền tạm giữ, và tài khoản tiền thật tại từng ngân hàng đối tác. Chúng giúp mọi dòng tiền đều có đối ứng và có thể đối soát.",
      },
      {
        question: "Tài khoản rất nóng (ví dụ tài khoản phí nhận tiền từ mọi giao dịch) gây tranh chấp thì xử lý thế nào?",
        answer: "Chia tài khoản đó thành nhiều tài khoản con (shard) và chọn ngẫu nhiên khi ghi, hay ghi bút toán vào tài khoản trung gian rồi tổng hợp theo lô định kỳ. Tổng của các shard vẫn bằng số dư thật.",
      },
    ],
  },
]);
