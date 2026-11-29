// Redis & Kafka — thứ tự học: Redis cơ bản → persistence & HA → patterns → Kafka cơ bản → độ tin cậy → vận hành.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Redis cơ bản ----------
  {
    id: "infra-middle-01",
    level: "middle",
    section: "Redis cơ bản",
    topics: ["redis", "single-thread", "performance"],
    question: "Vì sao Redis nhanh dù thực thi lệnh trên một thread? Từ đó suy ra những quy tắc khi dùng: tránh lệnh O(N) như KEYS (dùng SCAN), giảm round-trip bằng pipelining, và nhận biết lệnh nào đang làm chậm server.",
    answer: "Dữ liệu nằm hoàn toàn trong RAM, cấu trúc dữ liệu được tối ưu, mạng dùng I/O multiplexing (epoll), và một thread thực thi lệnh thì không tốn chi phí lock hay context switch. Mỗi lệnh vì thế là nguyên tử. Hệ quả: một lệnh chậm (O(N) trên tập lớn, script Lua dài) chặn toàn bộ client khác.",
    explanation: [
      "Giới hạn thường là mạng và số round-trip chứ không phải CPU: một instance xử lý được khoảng 100.000 lệnh đơn giản mỗi giây. Từ Redis 6 có I/O threads để đọc ghi socket song song, nhưng việc thực thi lệnh vẫn tuần tự.",
      "Tính nguyên tử của từng lệnh rất hữu ích: INCR, SETNX, LPUSH an toàn khi nhiều client cùng gọi mà không cần lock. Nhưng chuỗi nhiều lệnh (GET rồi SET) thì không nguyên tử. Cần MULTI/EXEC, WATCH hoặc script Lua.",
      "Các lệnh nguy hiểm trên production: KEYS * (quét toàn bộ keyspace), SMEMBERS hay HGETALL trên tập hàng triệu phần tử, DEL một key cực lớn, FLUSHALL. Dùng SLOWLOG GET để tìm lệnh chậm, và dùng rename-command hoặc ACL để chặn lệnh nguy hiểm.",
      "KEYS duyệt toàn bộ keyspace trong một lệnh, nên với hàng triệu key nó chặn Redis hàng trăm mili giây tới vài giây. SCAN duyệt dần theo cursor, mỗi lần một ít key, đổi lại có thể trả trùng. Pipelining gửi nhiều lệnh liên tiếp mà không chờ từng response, giảm N round-trip xuống 1: với RTT 0,5ms, 1.000 lệnh GET tuần tự mất khoảng 500ms, còn pipeline chỉ vài mili giây. Pipelining không nguyên tử (lệnh của client khác có thể xen vào), muốn nguyên tử thì dùng MULTI hay Lua.",
    ],
    followUps: [
      {
        question: "SLOWLOG và LATENCY MONITOR dùng thế nào?",
        answer: "SLOWLOG GET liệt kê các lệnh chạy lâu hơn ngưỡng slowlog-log-slower-than (tính theo thời gian thực thi trên server, không gồm mạng). LATENCY DOCTOR và LATENCY HISTORY cho biết các sự kiện gây trễ (fork, expire, eviction) theo thời gian.",
      },
      {
        question: "Pipeline quá lớn có vấn đề gì?",
        answer: "Server phải giữ toàn bộ response trong output buffer cho tới khi gửi xong, client chờ lâu mới nhận được kết quả, và trong Cluster phải chia theo node chứa slot. Chia thành lô vài trăm tới vài nghìn lệnh.",
      },
      {
        question: "I/O threads của Redis 6 trở lên giúp gì và không giúp gì?",
        answer: "Đọc ghi socket và parse giao thức được làm song song, tăng throughput khi nhiều kết nối và payload lớn. Việc thực thi lệnh vẫn tuần tự, nên một lệnh chậm vẫn chặn mọi client.",
      },
    ],
  },
  {
    id: "infra-middle-02",
    level: "middle",
    section: "Redis cơ bản",
    topics: ["redis", "data-structures"],
    question: "Redis có những cấu trúc dữ liệu chính nào? Cho ví dụ use case phù hợp với từng loại.",
    answer: "String (cache giá trị, counter, cờ), Hash (object nhiều field như profile hay giỏ hàng), List (hàng đợi đơn giản, danh sách gần nhất), Set (tập duy nhất, quan hệ như tag, follower), Sorted Set (leaderboard, hàng đợi theo thời gian, rate limit sliding window), Stream (log sự kiện có consumer group), cùng HyperLogLog (đếm phần tử khác nhau xấp xỉ) và Bitmap (cờ theo id, điểm danh theo ngày).",
    explanation: [
      "Chọn đúng cấu trúc giúp thao tác thành nguyên tử và hiệu quả ngay trên server: cập nhật một field của profile bằng HSET thay vì GET cả JSON, sửa, rồi SET lại (vừa tốn băng thông vừa có race condition). ZINCRBY cập nhật điểm và giữ thứ tự xếp hạng trong O(log N).",
      "HyperLogLog đếm số người dùng khác nhau với sai số khoảng 0,81% mà chỉ tốn tối đa 12KB cho mỗi key, bất kể có hàng trăm triệu phần tử. Bitmap lưu trạng thái của 100 triệu user chỉ trong 12,5MB.",
      "Hash và Set nhỏ được Redis lưu dưới dạng mã hóa gọn (listpack) và tốn ít bộ nhớ hơn nhiều so với nhiều key String riêng. Gom các field liên quan vào một Hash (theo ngưỡng hash-max-listpack-entries) là kỹ thuật tiết kiệm bộ nhớ phổ biến.",
    ],
    example: String.raw`HSET user:42 name "An" plan "pro"
ZINCRBY leaderboard:2026-11 50 user:42
ZREVRANGE leaderboard:2026-11 0 9 WITHSCORES
PFADD visitors:2026-11-25 user:42
SETBIT checkin:2026-11-25 42 1`,
    followUps: [
      {
        question: "Khi nào dùng Hash thay vì nhiều key String riêng?",
        answer: "Khi các field thuộc cùng một đối tượng và thường đọc ghi cùng nhau, hay khi có rất nhiều đối tượng nhỏ: Hash nhỏ được mã hóa gọn (listpack) nên tiết kiệm bộ nhớ đáng kể. Nhược điểm là TTL chỉ đặt được cho cả key (Redis 7.4 trở lên mới có TTL theo field với HEXPIRE).",
      },
      {
        question: "Sorted Set có thể làm hàng đợi theo thời gian (delayed queue) thế nào?",
        answer: "Score là thời điểm cần xử lý. Worker lấy các phần tử có score nhỏ hơn hoặc bằng hiện tại (ZRANGEBYSCORE) rồi xóa nguyên tử (Lua hay ZPOPMIN kèm kiểm tra), để hai worker không lấy trùng.",
      },
      {
        question: "HyperLogLog có thể gộp nhiều tập lại không?",
        answer: "Có, PFMERGE gộp nhiều HyperLogLog thành một (ví dụ người dùng duy nhất theo ngày gộp thành theo tuần) mà vẫn giữ sai số khoảng 0,81%, điều mà đếm chính xác bằng Set rất tốn bộ nhớ.",
      },
    ],
  },
  {
    id: "infra-middle-03",
    level: "middle",
    section: "Redis cơ bản",
    topics: ["redis", "ttl", "eviction", "maxmemory"],
    question: "Redis xóa key hết hạn thế nào? Khi bộ nhớ đầy (maxmemory), các chính sách eviction hoạt động ra sao?",
    answer: "Key hết hạn bị xóa theo hai cách: lười (xóa khi có ai truy cập) và chủ động (định kỳ lấy mẫu ngẫu nhiên các key có TTL). Khi chạm maxmemory, Redis làm theo maxmemory-policy: noeviction (mặc định, báo lỗi khi ghi), allkeys-lru hay allkeys-lfu (loại key ít dùng trong toàn bộ), volatile-* (chỉ loại trong các key có TTL), hoặc random.",
    explanation: [
      "Với Redis dùng làm cache, nên đặt maxmemory rõ ràng (để lại dư địa cho fork khi persistence và cho overhead) cùng allkeys-lru hoặc allkeys-lfu. Để mặc định noeviction thì khi đầy, mọi lệnh ghi lỗi, và ứng dụng cache có thể sập theo.",
      "volatile-lru chỉ loại các key có TTL. Nếu phần lớn key không có TTL thì Redis gần như không loại được gì và vẫn báo lỗi khi đầy. LRU và LFU trong Redis là xấp xỉ (lấy mẫu vài key rồi loại key 'tệ' nhất), đủ tốt và rẻ.",
      "Nếu một instance vừa làm cache vừa lưu dữ liệu không được mất (session, job), eviction có thể xóa nhầm dữ liệu quan trọng. Tách thành hai instance với chính sách khác nhau. Theo dõi evicted_keys và expired_keys trong INFO stats.",
    ],
    followUps: [
      {
        question: "Có cách nào để key tự hết hạn đúng thời điểm chính xác không?",
        answer: "Không đảm bảo: key hết hạn sẽ không đọc được nữa (xóa lười khi truy cập), nhưng việc giải phóng bộ nhớ diễn ra dần qua lấy mẫu. Không dựa vào sự kiện hết hạn (keyspace notification) cho logic cần đúng thời điểm, vì nó có thể trễ và không được gửi lại.",
      },
      {
        question: "LFU khác LRU thế nào khi chọn eviction policy?",
        answer: "LRU loại key lâu nhất không được truy cập, nên một lần quét qua nhiều key ít dùng có thể đẩy key nóng ra. LFU loại key ít được truy cập nhất (có suy giảm theo thời gian), giữ key nóng tốt hơn với mẫu truy cập ổn định.",
      },
      {
        question: "Đặt TTL cho key có giá trị thay đổi bằng SET có mất TTL không?",
        answer: "Có: SET ghi đè sẽ xóa TTL cũ, trừ khi dùng tùy chọn KEEPTTL hay đặt lại EX. Nhiều lệnh sửa giá trị như INCR, HSET thì giữ TTL. Đây là nguồn bug key 'sống mãi'.",
      },
    ],
  },
  {
    id: "infra-middle-22",
    level: "middle",
    section: "Redis cơ bản",
    topics: ["redis", "cache", "primary-database"],
    question: "Có nên dùng Redis làm nguồn sự thật (session store, rate limit, trạng thái realtime) thay vì chỉ làm cache? Cần những gì để vận hành Redis như một database, và session store đặt ra yêu cầu riêng nào?",
    answer: "Được, với dữ liệu phù hợp: vừa bộ nhớ, chấp nhận được việc mất một khoảng nhỏ dữ liệu khi sự cố (theo cấu hình persistence và replication), và truy vấn theo key hay cấu trúc đơn giản. Không phù hợp với dữ liệu cần transaction phức tạp, truy vấn linh hoạt theo nhiều điều kiện, hay đảm bảo độ bền tuyệt đối như dữ liệu tài chính.",
    explanation: [
      "Use case hợp lý: session, rate limit, leaderboard, trạng thái realtime, hàng đợi nhẹ, feature flag. Ở đó tốc độ và cấu trúc dữ liệu của Redis là lợi thế, và mất vài giây dữ liệu không phải thảm họa.",
      "Giới hạn: chi phí RAM cao hơn đĩa nhiều lần, không có truy vấn ad-hoc hay index phụ (phải tự duy trì Set hay ZSet làm index), không có ràng buộc toàn vẹn, replication bất đồng bộ. Thiết kế key và cách truy cập phải chốt từ đầu vì đổi về sau rất tốn kém.",
      "Một khi Redis giữ dữ liệu không thể dựng lại, vận hành phải nâng lên như một database: AOF, replica và failover, backup định kỳ có kiểm tra khôi phục, giám sát bộ nhớ và cảnh báo trước khi đầy. Hãy ghi rõ instance nào là cache, instance nào là nguồn sự thật.",
      "Session store là ví dụ điển hình: lưu phiên theo id ngẫu nhiên khó đoán, đặt TTL và gia hạn khi có hoạt động, dùng Hash để cập nhật từng field, và duy trì Set user:{id}:sessions để thu hồi mọi phiên khi đổi mật khẩu. Eviction không được xóa session (instance riêng với noeviction hay maxmemory đủ lớn), và cần HA để Redis chết không làm mọi người dùng bị đăng xuất.",
    ],
    followUps: [
      {
        question: "Gia hạn TTL của session ở mọi request có vấn đề gì?",
        answer: "Mỗi request thêm một lệnh ghi, tải ghi tăng đáng kể. Chỉ gia hạn khi TTL còn lại dưới một ngưỡng (ví dụ còn dưới một nửa), giảm phần lớn lượt ghi mà trải nghiệm không đổi.",
      },
      {
        question: "Bảo vệ kết nối tới Redis giữ dữ liệu nhạy cảm thế nào?",
        answer: "Bật TLS, dùng ACL với user riêng theo ứng dụng và chỉ cho phép lệnh cần thiết, đặt Redis trong mạng private, và vô hiệu hóa các lệnh nguy hiểm như FLUSHALL, CONFIG, DEBUG cho user ứng dụng.",
      },
      {
        question: "Khi Redis giữ dữ liệu quan trọng, backup thế nào?",
        answer: "Lưu snapshot RDB định kỳ ra object storage ở tài khoản khác, giữ AOF cho độ bền gần thời gian thực, và kiểm tra khôi phục định kỳ. Dịch vụ managed (ElastiCache, Memorystore) có snapshot tự động nhưng vẫn cần thử khôi phục.",
      },
    ],
  },
  {
    id: "infra-middle-27",
    level: "middle",
    section: "Redis cơ bản",
    topics: ["redis", "memcached", "local-cache", "caching-layers"],
    question: "Chọn lớp cache nào: cache trong process (Caffeine, ristretto), Memcached, hay Redis? Khi nào nên kết hợp nhiều tầng (L1 cục bộ cộng L2 dùng chung), và vấn đề nhất quán giữa các tầng xử lý thế nào?",
    answer: "Cache trong process nhanh nhất (nano giây, không qua mạng, không serialize) nhưng mỗi instance một bản, tốn bộ nhớ của ứng dụng, và mất khi restart. Memcached là cache phân tán đơn giản, đa luồng, chỉ có key-value với LRU, không persistence hay replication. Redis có cấu trúc dữ liệu phong phú, persistence, replication, Lua, phù hợp khi cần hơn một cache thuần. Hai tầng (L1 cục bộ với TTL rất ngắn cộng L2 Redis) giảm mạnh tải lên Redis với dữ liệu nóng, đổi lại các instance có thể lệch nhau trong khoảng TTL của L1, nên cần TTL ngắn hay pub/sub để vô hiệu hóa.",
    explanation: [
      "Cache cục bộ hợp với dữ liệu nhỏ, đọc cực nhiều, chịu được lệch vài giây (cấu hình, danh mục, feature flag, dữ liệu tham chiếu). Caffeine dùng thuật toán W-TinyLFU cho tỉ lệ hit tốt hơn LRU đơn thuần. Luôn giới hạn kích thước để không gây OOM.",
      "Memcached vẫn hợp lý khi chỉ cần cache key-value đơn giản ở quy mô lớn, tận dụng nhiều core trên một node. Redis đơn luồng thực thi lệnh nên với tải rất lớn cần nhiều instance hay Cluster. Trong thực tế, Redis (hay Valkey) thường được chọn vì linh hoạt và quen thuộc.",
      "Vô hiệu hóa L1 khi dữ liệu thay đổi: publish thông báo qua Redis pub/sub, mọi instance nghe và xóa key tương ứng trong L1. Redis 6 có client-side caching (tracking) để server tự thông báo cho client khi key nó đã đọc bị thay đổi.",
    ],
    followUps: [
      {
        question: "Valkey là gì?",
        answer: "Bản fork mã nguồn mở của Redis (dưới Linux Foundation) ra đời sau khi Redis đổi giấy phép năm 2024, tương thích giao thức và lệnh. Nhiều nhà cung cấp cloud chuyển sang Valkey cho dịch vụ managed.",
      },
      {
        question: "Cache trong process gây vấn đề gì khi có nhiều instance phía sau load balancer?",
        answer: "Mỗi instance có tỉ lệ hit riêng và giữ bản sao riêng, request liên tiếp của một người dùng tới các instance khác nhau có thể thấy dữ liệu khác nhau. Tổng bộ nhớ cache nhân theo số instance.",
      },
      {
        question: "Có nên cache kết quả tính toán nặng trong Redis hay trong process?",
        answer: "Nếu kết quả dùng chung cho nhiều người và tốn kém để tính (báo cáo tổng hợp), Redis giúp mọi instance dùng lại, tính một lần. Nếu nhỏ và đọc cực nhiều, thêm L1 cục bộ phía trước để tránh round-trip mạng.",
      },
    ],
  },
  {
    id: "infra-senior-01",
    level: "senior",
    section: "Redis cơ bản",
    topics: ["redis", "big-key", "memory", "latency"],
    question: "Big key trong Redis là gì, gây ra vấn đề gì và xử lý thế nào?",
    answer: "Big key là key có giá trị rất lớn (String hàng MB) hoặc cấu trúc có rất nhiều phần tử (Hash, Set, ZSet hàng triệu phần tử). Nó gây chặn khi đọc, xóa hay hết hạn, mất cân bằng bộ nhớ giữa các node trong cluster, nghẽn băng thông mạng, và làm migrate slot hay đồng bộ replica chậm. Cách xử lý là chia nhỏ key, xóa bằng UNLINK, và phát hiện sớm.",
    explanation: [
      "Ví dụ: lưu toàn bộ follower của một người nổi tiếng trong một Set 10 triệu phần tử. SMEMBERS kéo về hàng trăm MB, DEL hay hết hạn chặn Redis vài giây (nếu chưa bật lazyfree), và node chứa key đó dùng nhiều bộ nhớ hơn hẳn các node khác.",
      "Chia nhỏ: băm theo id phần tử thành N key con (followers:{celeb}:0..63), phân trang theo thời gian, hoặc chuyển dữ liệu lớn sang kho phù hợp hơn (DB, object storage) và chỉ cache phần nóng. Đọc tập lớn bằng SSCAN hay HSCAN thay vì lấy hết một lần.",
      "Phát hiện: redis-cli --bigkeys hoặc --memkeys (lấy mẫu, chạy trên replica), MEMORY USAGE key, phân tích file RDB offline. Đặt bật lazyfree-lazy-expire và lazyfree-lazy-eviction để việc giải phóng bộ nhớ diễn ra ở thread nền.",
    ],
    followUps: [
      {
        question: "Vì sao xóa một key lớn bằng DEL có thể chặn Redis?",
        answer: "DEL giải phóng bộ nhớ của mọi phần tử ngay trên thread chính, với Set hàng triệu phần tử có thể mất hàng trăm mili giây tới vài giây. UNLINK chỉ gỡ key khỏi keyspace rồi giải phóng bộ nhớ ở thread nền.",
      },
      {
        question: "Big key ảnh hưởng gì tới replication và failover?",
        answer: "Thay đổi trên key lớn sinh nhiều dữ liệu replication, và full sync (khi replica mới hay mất đồng bộ) phải truyền cả snapshot lớn. Di chuyển slot chứa big key trong Cluster cũng chặn lâu.",
      },
      {
        question: "Phát hiện big key mà không làm ảnh hưởng production thế nào?",
        answer: "Chạy redis-cli --bigkeys hay --memkeys trên replica (dùng SCAN, ít ảnh hưởng), hay phân tích file RDB offline bằng công cụ như rdb-tools hay redis-rdb-cli. Đặt cảnh báo khi MEMORY USAGE của key quan trọng vượt ngưỡng.",
      },
    ],
  },

  // ---------- 2. Redis persistence & HA ----------
  {
    id: "infra-middle-06",
    level: "middle",
    section: "Redis persistence & HA",
    topics: ["redis", "rdb", "aof", "persistence"],
    question: "RDB và AOF khác nhau thế nào? Nên cấu hình persistence của Redis ra sao?",
    answer: "RDB chụp snapshot toàn bộ dữ liệu định kỳ: file gọn, khởi động lại nhanh, nhưng mất dữ liệu kể từ lần snapshot cuối. AOF ghi lại từng lệnh ghi: mất ít dữ liệu hơn (khoảng 1 giây với appendfsync everysec), nhưng file lớn hơn và khôi phục chậm hơn. Thường bật cả hai, hoặc tắt hẳn nếu Redis chỉ là cache có thể dựng lại từ DB.",
    explanation: [
      "Cả RDB lẫn AOF rewrite đều fork process con. Copy-on-write khiến các trang bị sửa trong lúc fork phải nhân bản, nên với tải ghi cao, bộ nhớ có thể tăng gần gấp đôi tạm thời. Vì vậy maxmemory phải chừa khoảng trống, và fork trên instance hàng chục GB có thể gây khựng (latency spike) đáng kể.",
      "appendfsync: always (fsync mỗi lệnh, an toàn nhất nhưng rất chậm), everysec (cân bằng, mặc định), no (để OS tự flush, có thể mất khoảng 30 giây dữ liệu). Từ Redis 7, AOF chia thành file base và file incremental để rewrite hiệu quả hơn.",
      "Câu hỏi cốt lõi: nếu mất dữ liệu trong Redis thì sao? Cache có thể dựng lại thì có thể tắt persistence để có hiệu năng tốt nhất. Nếu Redis là nguồn sự thật duy nhất (session, rate limit, queue) thì cần AOF, replica, backup định kỳ và kiểm tra việc khôi phục.",
    ],
    followUps: [
      {
        question: "Fork khi lưu RDB gây latency spike thế nào?",
        answer: "fork() phải sao chép bảng trang của process, với dataset hàng chục GB có thể mất hàng chục tới hàng trăm mili giây, trong thời gian đó Redis không phục vụ. Theo dõi latest_fork_usec trong INFO, dùng instance nhỏ hơn hay tắt THP để giảm.",
      },
      {
        question: "AOF rewrite là gì?",
        answer: "AOF ghi mọi lệnh nên tăng mãi. Rewrite tạo AOF mới chỉ chứa lệnh tối thiểu để dựng lại trạng thái hiện tại (một SET cho mỗi key thay vì hàng nghìn INCR), chạy ở process con, rồi hoán đổi.",
      },
      {
        question: "Có nên bật persistence trên master khi đã có replica không?",
        answer: "Nếu master không có persistence mà tự khởi động lại, nó lên với dữ liệu rỗng, và replica đồng bộ theo master sẽ xóa sạch dữ liệu của mình. Hoặc bật persistence, hoặc đảm bảo master không tự khởi động lại mà để failover xử lý.",
      },
    ],
  },
  {
    id: "infra-middle-07",
    level: "middle",
    section: "Redis persistence & HA",
    topics: ["redis", "replication", "async"],
    question: "Replication của Redis hoạt động thế nào? Vì sao có thể mất dữ liệu khi failover?",
    answer: "Replica kết nối tới master, nhận một snapshot ban đầu rồi nhận tiếp luồng lệnh ghi. Replication là bất đồng bộ: master trả OK cho client trước khi replica nhận được lệnh. Nếu master chết ngay sau đó và replica được promote, các lệnh ghi chưa kịp sang replica bị mất.",
    explanation: [
      "Lệnh WAIT numreplicas timeout cho phép client chờ tới khi lệnh ghi đã được ít nhất N replica xác nhận, giảm (nhưng không loại bỏ hoàn toàn) khả năng mất dữ liệu, vì replica vẫn có thể chưa ghi xuống đĩa và failover có thể chọn replica khác.",
      "min-replicas-to-write và min-replicas-max-lag khiến master từ chối ghi khi không đủ replica bắt kịp. Điều này hạn chế thiệt hại khi master bị cô lập khỏi các replica (split-brain): master cũ ngừng nhận ghi thay vì nhận rồi mất sau khi bị hạ cấp.",
      "Thiết kế ứng dụng phải chấp nhận Redis có thể mất một lượng nhỏ dữ liệu khi failover. Dữ liệu yêu cầu độ bền tuyệt đối (số dư, đơn hàng) phải nằm trong DB có transaction, còn Redis là lớp tăng tốc hoặc dữ liệu tạm thời.",
    ],
    followUps: [
      {
        question: "Partial resynchronization là gì?",
        answer: "Khi replica mất kết nối ngắn, nó gửi offset đã nhận, và master gửi tiếp phần còn thiếu từ replication backlog nếu vẫn còn trong buffer. Nếu không còn (backlog nhỏ, mất kết nối lâu), phải full sync bằng snapshot, rất tốn. Tăng repl-backlog-size cho mạng không ổn định.",
      },
      {
        question: "Đọc từ replica của Redis có rủi ro gì?",
        answer: "Dữ liệu có thể cũ vì replication bất đồng bộ. Với cache hay dữ liệu chịu trễ thì ổn, còn với rate limit, lock hay session vừa tạo thì có thể sai. Trong Cluster phải bật READONLY trên kết nối tới replica.",
      },
      {
        question: "WAIT có làm Redis trở thành nhất quán mạnh không?",
        answer: "Không. WAIT chỉ đảm bảo đã có N replica nhận lệnh, không đảm bảo chúng đã ghi xuống đĩa, và failover vẫn có thể chọn replica chưa nhận. Nó giảm xác suất mất dữ liệu chứ không loại bỏ hoàn toàn.",
      },
    ],
  },
  {
    id: "infra-middle-23",
    level: "middle",
    section: "Redis persistence & HA",
    topics: ["redis", "memory", "fragmentation", "monitoring"],
    question: "Khi giám sát bộ nhớ Redis, cần nhìn những chỉ số nào trong INFO memory? mem_fragmentation_ratio cao nghĩa là gì?",
    answer: "used_memory (bộ nhớ dữ liệu theo Redis), used_memory_rss (bộ nhớ OS thực cấp cho process), maxmemory, và mem_fragmentation_ratio (rss chia used_memory). Tỉ lệ cao hơn khoảng 1,5 nghĩa là bộ nhớ bị phân mảnh: Redis đã giải phóng dữ liệu nhưng allocator chưa trả lại được cho OS. Tỉ lệ dưới 1 nghĩa là một phần đang bị swap, rất nguy hiểm cho latency.",
    explanation: [
      "Phân mảnh thường xảy ra sau khi xóa hoặc cập nhật nhiều key với kích thước khác nhau. Từ Redis 4 có activedefrag để chống phân mảnh ở nền với chi phí CPU nhỏ. Restart hay failover sang replica cũng dọn được phân mảnh.",
      "Lập kế hoạch dung lượng phải dựa trên RSS chứ không phải used_memory, và chừa chỗ cho fork khi lưu RDB hay rewrite AOF (copy-on-write), buffer của client và replica. Đặt maxmemory khoảng 60–75% RAM của máy hay container nếu bật persistence.",
      "Các chỉ số đi kèm: evicted_keys, connected_clients, client output buffer (một client chậm hay replica chậm có thể làm buffer phình to), latency từ LATENCY DOCTOR. Đừng bao giờ để Redis swap: đặt vm.overcommit_memory=1 và tắt transparent huge pages như khuyến cáo.",
    ],
    example: String.raw`redis-cli INFO memory | grep -E 'used_memory_human|used_memory_rss_human|maxmemory_human|mem_fragmentation_ratio'
redis-cli MEMORY DOCTOR`,
    followUps: [
      {
        question: "activedefrag có chi phí gì?",
        answer: "Chạy ở nền, sử dụng CPU để di chuyển dữ liệu nhằm gom bộ nhớ, và có tham số giới hạn phần trăm CPU. Chỉ bật khi phân mảnh thực sự cao, và theo dõi ảnh hưởng tới latency.",
      },
      {
        question: "Client output buffer có thể làm bộ nhớ tăng vọt thế nào?",
        answer: "Client đọc chậm (hay replica chậm, hay subscriber pub/sub không đọc kịp) khiến Redis tích dữ liệu chờ gửi trong buffer. Đặt client-output-buffer-limit để ngắt client vượt giới hạn, thay vì để Redis bị hết bộ nhớ.",
      },
      {
        question: "used_memory_peak cao bất thường gợi ý điều gì?",
        answer: "Đã có thời điểm dùng nhiều bộ nhớ hơn hẳn bình thường: big key tạm thời, buffer client tăng vọt, hay đợt nạp dữ liệu. Bộ nhớ đó có thể chưa được trả lại cho OS, làm RSS và phân mảnh cao.",
      },
    ],
  },
  {
    id: "infra-senior-02",
    level: "senior",
    section: "Redis persistence & HA",
    topics: ["redis", "sentinel", "cluster", "high-availability"],
    question: "Redis Sentinel và Redis Cluster khác nhau thế nào? Khi nào chọn cái nào?",
    answer: "Sentinel cung cấp tính sẵn sàng cao cho một master cùng các replica: theo dõi, tự failover, và cho client biết master hiện tại. Dữ liệu không được chia nhỏ, nên giới hạn ở bộ nhớ và throughput ghi của một máy. Cluster chia dữ liệu thành 16.384 slot trên nhiều master, mỗi master có replica, vừa mở rộng vừa tự failover, nhưng hạn chế các thao tác nhiều key.",
    explanation: [
      "Chọn Sentinel (hoặc dịch vụ managed có failover) khi dữ liệu vừa một máy và cần đơn giản: mọi lệnh đa key, transaction, Lua hoạt động bình thường. Cần tối thiểu 3 Sentinel trên các máy khác nhau để có đa số khi bầu chọn.",
      "Chọn Cluster khi dữ liệu hoặc throughput ghi vượt một máy. Client phải hỗ trợ cluster (xử lý chuyển hướng MOVED và ASK, cache bản đồ slot). Lệnh đa key chỉ chạy được khi mọi key nằm cùng slot, nên cần thiết kế key với hash tag.",
      "Trước khi chọn Cluster, hãy cân nhắc chia theo chức năng (instance riêng cho cache, session, rate limit) hoặc dùng read replica cho tải đọc. Cluster tăng độ phức tạp vận hành: resharding, giám sát cân bằng slot, và hành vi khi một phần cluster mất kết nối.",
    ],
    followUps: [
      {
        question: "Vì sao cần ít nhất 3 Sentinel?",
        answer: "Failover cần đa số Sentinel đồng ý rằng master đã chết và bầu một Sentinel điều phối. Với 2 Sentinel, mất một là không còn đa số. 3 Sentinel trên 3 máy hay zone khác nhau chịu được mất một.",
      },
      {
        question: "Client kết nối tới Redis qua Sentinel thế nào?",
        answer: "Client hỏi Sentinel địa chỉ master hiện tại theo tên (SENTINEL get-master-addr-by-name), kết nối tới đó, và nghe thông báo khi failover để kết nối lại. Thư viện client phải hỗ trợ Sentinel, nếu không phải dùng proxy.",
      },
      {
        question: "Redis Cluster có hỗ trợ nhiều database (SELECT) không?",
        answer: "Không, Cluster chỉ có database 0. Muốn tách dữ liệu thì dùng tiền tố key hay cluster riêng.",
      },
    ],
  },
  {
    id: "infra-senior-03",
    level: "senior",
    section: "Redis persistence & HA",
    topics: ["redis-cluster", "hash-tag", "crossslot"],
    question: "Lỗi CROSSSLOT trong Redis Cluster là gì? Dùng hash tag thế nào và có rủi ro gì?",
    answer: "Trong Cluster, lệnh đa key (MGET, transaction, script Lua) chỉ chạy khi mọi key thuộc cùng một slot. Nếu không, Redis trả lỗi CROSSSLOT. Hash tag {…} buộc Redis chỉ băm phần trong ngoặc nhọn, nên các key như cart:{user42} và cart-items:{user42} nằm cùng slot. Rủi ro: dùng hash tag quá rộng làm dồn dữ liệu và tải vào một node.",
    explanation: [
      "Thiết kế key theo đơn vị nhất quán của nghiệp vụ: mọi key của một user, một đơn hàng hay một tenant dùng chung hash tag là id đó. Như vậy các thao tác cần nguyên tử trên cùng thực thể vẫn dùng được MULTI hay Lua.",
      "Đừng dùng hash tag kiểu {global} hay {cache} cho cả một loại dữ liệu lớn: tất cả dồn vào một slot trên một node, mất hoàn toàn lợi ích phân tán, và tạo hot node. Cũng tránh hash tag theo tenant nếu có một tenant chiếm phần lớn dữ liệu.",
      "Thư viện client có thể mô phỏng MGET xuyên slot bằng cách chia lệnh theo node rồi gộp kết quả. Tiện, nhưng mất tính nguyên tử và tốn nhiều round-trip. Kiểm tra slot của key bằng CLUSTER KEYSLOT khi thiết kế.",
    ],
    example: String.raw`CLUSTER KEYSLOT cart:{user42}        # cùng slot
CLUSTER KEYSLOT cart-items:{user42}
MULTI
HSET cart:{user42} total 120000
RPUSH cart-items:{user42} sku-1 sku-2
EXEC`,
    followUps: [
      {
        question: "Lỗi MOVED và ASK khác nhau thế nào?",
        answer: "MOVED nghĩa là slot đã thuộc hẳn về node khác, client cập nhật bản đồ slot và gửi lại. ASK xuất hiện trong lúc slot đang được di chuyển: key có thể đã sang node mới, client gửi lệnh ASKING rồi gửi lại tới node đó một lần mà không cập nhật bản đồ.",
      },
      {
        question: "Script Lua trong Cluster có giới hạn gì?",
        answer: "Mọi key script dùng phải truyền qua tham số KEYS và nằm cùng một slot, nếu không bị từ chối. Truy cập key không khai báo trong KEYS là sai quy tắc và có thể tới nhầm node.",
      },
      {
        question: "Resharding Redis Cluster có ảnh hưởng gì?",
        answer: "Di chuyển slot từng key một, key lớn gây chặn, client gặp nhiều chuyển hướng ASK trong lúc di chuyển, và tăng tải mạng. Nên làm vào giờ thấp điểm, theo dõi latency, và tránh big key.",
      },
    ],
  },
  {
    id: "infra-senior-16",
    level: "senior",
    section: "Redis persistence & HA",
    topics: ["redis", "latency", "troubleshooting", "fork", "swap"],
    question: "Redis thỉnh thoảng có latency spike hàng trăm mili giây dù tải bình thường. Các nguyên nhân phổ biến là gì và chẩn đoán theo trình tự nào?",
    answer: "Nguyên nhân thường gặp: lệnh chậm (O(N) trên tập lớn, KEYS, script Lua dài), fork khi lưu RDB hay rewrite AOF trên dataset lớn, fsync của AOF bị chặn bởi đĩa chậm, xóa hay hết hạn hàng loạt big key trên thread chính, swap, transparent huge pages, CPU bị tranh chấp hay throttle (container, máy ảo có steal time), và vấn đề mạng hay client (connection pool cạn, client chờ). Chẩn đoán từ SLOWLOG, LATENCY DOCTOR, INFO (latest_fork_usec, mem_fragmentation_ratio), rồi tới hệ điều hành và phía client.",
    explanation: [
      "Phân biệt latency ở server và ở client: SLOWLOG chỉ đo thời gian thực thi lệnh. Nếu SLOWLOG sạch mà client vẫn thấy chậm, vấn đề nằm ở hàng đợi (lệnh phải chờ lệnh khác), mạng, hay chính client (GC pause, pool cạn). redis-cli --latency từ cùng máy với ứng dụng cho latency nền của mạng và server.",
      "Fork: với dataset 30GB, fork có thể mất hàng trăm mili giây (sao chép bảng trang), trong đó Redis không phục vụ. Xem latest_fork_usec. Giảm bằng dataset nhỏ hơn mỗi instance, tắt THP, lưu RDB trên replica thay vì master, hay chuyển sang AOF với tần suất rewrite thấp.",
      "Hết hạn hàng loạt: nhiều key cùng TTL hết hạn cùng lúc, chu trình xóa chủ động chạy lâu hơn để dọn. Kết hợp big key (với lazyfree tắt) thì chặn đáng kể. Thêm jitter vào TTL và bật lazyfree-lazy-expire.",
      "Môi trường: Redis bị swap là thảm họa về latency (kiểm tra si và so trong vmstat, và used_memory_rss so với RAM). Container có CPU limit thấp bị throttle. Máy ảo nhiều steal time. Mỗi yếu tố đều làm thread duy nhất của Redis bị dừng.",
    ],
    example: String.raw`redis-cli SLOWLOG GET 10
redis-cli LATENCY DOCTOR
redis-cli INFO persistence | grep -E 'latest_fork_usec|aof_delayed_fsync'
redis-cli INFO memory | grep -E 'mem_fragmentation_ratio|used_memory_rss_human'
redis-cli --latency-history -i 5      # latency nền theo thời gian
cat /sys/kernel/mm/transparent_hugepage/enabled`,
    followUps: [
      {
        question: "aof_delayed_fsync tăng nghĩa là gì?",
        answer: "Số lần Redis phải chờ vì fsync của lần trước chưa xong (đĩa chậm hay đang bận). Với appendfsync everysec, Redis có thể chặn lệnh ghi tới khi fsync hoàn tất. Đĩa nhanh hơn hay tách AOF ra đĩa riêng giúp giảm.",
      },
      {
        question: "Vì sao nên lưu RDB trên replica thay vì master?",
        answer: "Fork và ghi snapshot tốn tài nguyên và gây latency spike. Làm trên replica thì master phục vụ client không bị ảnh hưởng. Nhưng nếu master không có persistence thì phải cẩn thận để master khởi động lại rỗng không xóa dữ liệu replica.",
      },
      {
        question: "Latency spike chỉ xảy ra ở một số client thì nghi điều gì?",
        answer: "Vấn đề nằm ở phía client hay mạng của chúng: connection pool quá nhỏ (chờ kết nối), GC pause của ứng dụng, kết nối qua zone hay region khác, hay client gửi pipeline lớn chặn chính nó. So sánh metric phía client với SLOWLOG để khoanh vùng.",
      },
    ],
  },

  // ---------- 3. Redis patterns ----------
  {
    id: "infra-middle-08",
    level: "middle",
    section: "Redis patterns",
    topics: ["redis", "distributed-lock", "setnx"],
    question: "Cài đặt distributed lock đơn giản bằng Redis thế nào cho đúng?",
    answer: "Lấy lock bằng một lệnh nguyên tử SET lock:key <token-ngẫu-nhiên> NX PX <ttl>. Nhả lock bằng script Lua chỉ xóa khi giá trị vẫn đúng token của mình. TTL bảo đảm lock tự nhả khi process chết. Token ngăn việc xóa nhầm lock mà người khác đã lấy sau khi lock của mình hết hạn.",
    explanation: [
      "Các lỗi kinh điển: SETNX rồi EXPIRE bằng hai lệnh (crash ở giữa thì lock không bao giờ hết hạn), DEL thẳng khi nhả (nếu công việc chạy lâu hơn TTL, lock đã hết hạn và người khác đã lấy, DEL sẽ xóa lock của họ), không có TTL.",
      "Chọn TTL: dài hơn thời gian xử lý bình thường khá nhiều. Với tác vụ dài thì gia hạn định kỳ (watchdog như Redisson làm), và tác vụ phải tự kiểm tra mình còn giữ lock trước các bước quan trọng.",
      "Lock trên một Redis đơn chỉ là 'cố gắng tốt nhất': failover có thể mất lock (replication bất đồng bộ), GC pause có thể khiến process tưởng mình còn giữ lock dù đã hết hạn. Lock dùng để tránh làm trùng công việc thì chấp nhận được. Lock bảo vệ tính đúng đắn của dữ liệu thì cần fencing token hoặc ràng buộc ở DB.",
    ],
    example: String.raw`SET lock:order:42 "c3f1-uuid" NX PX 30000

-- release.lua
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
end
return 0`,
    followUps: [
      {
        question: "Watchdog gia hạn lock (như Redisson) hoạt động thế nào?",
        answer: "Khi lock được lấy mà không chỉ định thời hạn, một tác vụ nền định kỳ gia hạn TTL chừng nào process còn giữ lock. Process chết thì không còn ai gia hạn, lock tự hết hạn. Giải quyết vấn đề chọn TTL, nhưng không chống được GC pause dài.",
      },
      {
        question: "Lock có reentrant trong Redis làm thế nào?",
        answer: "Lưu lock dạng Hash với field là định danh người giữ và giá trị là số lần đã lấy. Lấy lại cùng người thì tăng đếm, nhả thì giảm và chỉ xóa khi về 0. Toàn bộ bằng Lua để nguyên tử.",
      },
      {
        question: "Dùng lock Redis để chạy cron job đúng một lần trên nhiều instance có ổn không?",
        answer: "Ổn cho mục đích tránh làm trùng việc: lấy lock với TTL dài hơn thời gian job, instance không lấy được thì bỏ qua. Thỉnh thoảng chạy trùng khi failover hay job vượt TTL, nên job vẫn nên idempotent.",
      },
    ],
  },
  {
    id: "infra-middle-09",
    level: "middle",
    section: "Redis patterns",
    topics: ["redis", "rate-limiting", "lua"],
    question: "Cài đặt rate limiter bằng Redis thế nào? So sánh cách INCR kèm EXPIRE với sliding window bằng Sorted Set.",
    answer: "Fixed window: INCR rate:{user}:{phút} rồi đặt EXPIRE ở lần đầu, so với giới hạn. Đơn giản và rẻ, nhưng cho phép gấp đôi giới hạn ở ranh giới hai cửa sổ. Sliding window log: ZADD timestamp của mỗi request, ZREMRANGEBYSCORE bỏ phần cũ, ZCARD để đếm. Chính xác nhưng tốn bộ nhớ theo số request. Gói logic trong script Lua để nguyên tử.",
    explanation: [
      "INCR và EXPIRE nếu là hai lệnh riêng có thể để lại key không có TTL khi client crash giữa chừng, khiến user bị chặn vĩnh viễn. Hãy dùng script Lua, hoặc SET key 0 EX 60 NX trước rồi mới INCR.",
      "Token bucket trong Lua: lưu số token và thời điểm nạp cuối trong một Hash, mỗi request tính số token được nạp thêm theo thời gian đã trôi qua rồi trừ đi. Bộ nhớ cố định cho mỗi user, cho phép burst có kiểm soát. Đây là lựa chọn cân bằng nhất.",
      "Quyết định hành vi khi Redis lỗi: cho request qua (fail open, ưu tiên trải nghiệm) hay chặn (fail closed, ưu tiên bảo vệ). Thêm giới hạn cục bộ trong process làm lớp dự phòng. Trả về Retry-After và số lượt còn lại để client tự điều tiết.",
    ],
    example: String.raw`-- fixed window, nguyên tử
local c = redis.call("INCR", KEYS[1])
if c == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end
return c`,
    followUps: [
      {
        question: "Token bucket trong Redis bằng Lua lưu những gì?",
        answer: "Một Hash gồm số token còn lại và thời điểm nạp cuối. Mỗi request: tính số token được nạp thêm theo thời gian trôi qua (không vượt dung lượng), trừ 1 nếu đủ, cập nhật thời điểm, đặt TTL cho key. Bộ nhớ cố định mỗi khóa giới hạn.",
      },
      {
        question: "Dùng thời gian của Redis hay của ứng dụng trong script rate limit?",
        answer: "Nên dùng thời gian của Redis (lệnh TIME trong script) để mọi instance ứng dụng dùng chung một đồng hồ, tránh sai lệch do đồng hồ các máy lệch nhau.",
      },
      {
        question: "Rate limit phân tán có thể làm cục bộ mà không cần Redis không?",
        answer: "Có: mỗi instance giới hạn bằng limit chia số instance. Không cần mạng và không có điểm lỗi chung, đổi lại sai số khi tải không đều giữa các instance hay khi số instance thay đổi. Phù hợp cho bảo vệ thô hay làm lớp dự phòng.",
      },
    ],
  },
  {
    id: "infra-middle-10",
    level: "middle",
    section: "Redis patterns",
    topics: ["redis", "cache-penetration", "bloom-filter", "null-caching"],
    question: "Cache penetration (truy vấn liên tục những key không tồn tại) là gì và chống thế nào?",
    answer: "Request liên tục hỏi những id không tồn tại (do lỗi hoặc cố ý tấn công). Cache không bao giờ có giá trị nên mọi request đều xuyên xuống DB. Chống bằng cache cả kết quả rỗng với TTL ngắn, dùng Bloom filter để loại sớm id chắc chắn không tồn tại, và validate định dạng id ở biên.",
    explanation: [
      "Khác với stampede (một key nóng hết hạn) và avalanche (nhiều key cùng hết hạn), penetration là các key không bao giờ có trong cache. Kẻ tấn công chỉ cần duyệt các id ngẫu nhiên là đẩy được toàn bộ tải xuống DB.",
      "Null caching: lưu một giá trị đặc biệt như __none__ với TTL ngắn (30–60 giây), để nếu sau đó id được tạo ra thì không bị 'không tồn tại' quá lâu. Có thể chủ động xóa giá trị đó khi tạo bản ghi mới.",
      "Bloom filter (module RedisBloom, hoặc tự cài bằng Bitmap) trả lời 'chắc chắn không có' hoặc 'có thể có' với bộ nhớ rất nhỏ. Phải cập nhật filter khi tạo dữ liệu mới, và filter chuẩn không hỗ trợ xóa. Kết hợp rate limit theo client để chặn hành vi dò quét.",
    ],
    followUps: [
      {
        question: "Cache avalanche và cache penetration khác nhau thế nào?",
        answer: "Penetration là truy vấn liên tục các key không tồn tại nên luôn miss. Avalanche là nhiều key cùng hết hạn hay cache sập, khiến lượng lớn request cùng xuống DB. Penetration chống bằng null caching và Bloom filter, avalanche bằng jitter TTL và bảo vệ DB.",
      },
      {
        question: "Bloom filter có thể cho kết quả sai theo chiều nào?",
        answer: "Có thể trả lời 'có thể có' cho phần tử không tồn tại (dương tính giả, tỉ lệ điều chỉnh được theo kích thước), nhưng không bao giờ trả lời 'chắc chắn không có' cho phần tử đã thêm. Vì vậy chỉ dùng để loại sớm, phần còn lại vẫn kiểm tra DB.",
      },
      {
        question: "Cache giá trị rỗng có rủi ro gì?",
        answer: "Nếu bản ghi được tạo ngay sau đó, người dùng vẫn thấy 'không tồn tại' trong thời gian TTL. Giữ TTL ngắn cho giá trị rỗng, và xóa chủ động khi tạo bản ghi mới.",
      },
    ],
  },
  {
    id: "infra-middle-24",
    level: "middle",
    section: "Redis patterns",
    topics: ["redis", "sorted-set", "leaderboard", "pagination"],
    question: "Xây leaderboard bằng Redis Sorted Set thế nào? Xử lý đồng điểm và dữ liệu theo kỳ (tuần, tháng) ra sao?",
    answer: "Dùng ZINCRBY để cộng điểm, ZREVRANGE để lấy top N, ZREVRANK để lấy thứ hạng của một người, tất cả O(log N). Đồng điểm được Redis xếp theo thứ tự từ điển của member. Muốn ai đạt trước thì xếp trên, hãy mã hóa thời gian vào phần thập phân của score. Mỗi kỳ dùng một key riêng có TTL.",
    explanation: [
      "Score là số thực double. Kỹ thuật phá hòa: score = điểm × 10^k + (MAX_TS - thời điểm đạt), để cùng điểm thì ai đạt sớm hơn có score lớn hơn. Cần đảm bảo không vượt độ chính xác của double (khoảng 15–16 chữ số có nghĩa).",
      "Theo kỳ: key leaderboard:2026-W48, đặt EXPIRE sau khi kỳ kết thúc vài tuần. Tổng hợp nhiều kỳ dùng ZUNIONSTORE với trọng số. Bảng xếp hạng toàn cầu hàng chục triệu người vẫn ổn với một ZSET, nhưng nên lấy dữ liệu xung quanh một người (ZREVRANK rồi ZREVRANGE quanh vị trí đó) thay vì phân trang sâu.",
      "Redis nên là bản sao để phục vụ đọc nhanh. Lưu điểm gốc trong DB hoặc log sự kiện để dựng lại được khi Redis mất dữ liệu hay khi cần sửa điểm gian lận.",
    ],
    example: String.raw`ZINCRBY lb:2026-W48 30 user:42
ZREVRANGE lb:2026-W48 0 9 WITHSCORES   # top 10
ZREVRANK lb:2026-W48 user:42           # hạng (0-based)
EXPIRE lb:2026-W48 2592000`,
    followUps: [
      {
        question: "Lấy thứ hạng xung quanh một người dùng (người trên và dưới) thế nào?",
        answer: "Dùng ZREVRANK để lấy vị trí của họ, rồi ZREVRANGE từ vị trí trừ k tới vị trí cộng k. Hiệu quả cả với bảng xếp hạng hàng chục triệu người, vì Sorted Set hỗ trợ truy cập theo thứ hạng trong O(log N).",
      },
      {
        question: "ZUNIONSTORE với trọng số dùng cho việc gì?",
        answer: "Gộp nhiều bảng xếp hạng thành một, ví dụ điểm tháng bằng tổng điểm các tuần, hay điểm tổng hợp với trọng số khác nhau cho từng loại hoạt động. Kết quả lưu vào key mới, có thể đặt TTL.",
      },
      {
        question: "Leaderboard có cần lưu bền vững không?",
        answer: "Redis nên là bản phục vụ đọc nhanh. Lưu điểm gốc hay sự kiện cộng điểm trong DB hay log để dựng lại được khi Redis mất dữ liệu, và để điều tra hay hủy điểm gian lận.",
      },
    ],
  },
  {
    id: "infra-senior-04",
    level: "senior",
    section: "Redis patterns",
    topics: ["redis", "redlock", "fencing-token", "distributed-lock"],
    question: "Redlock là gì? Vì sao bị phê phán, và khi cần lock thực sự đảm bảo tính đúng thì làm gì?",
    answer: "Redlock lấy lock trên đa số (N/2+1) trong N instance Redis độc lập để chịu được một số instance chết. Martin Kleppmann chỉ ra nó dựa vào giả định về thời gian (đồng hồ không lệch nhiều, process không bị dừng lâu). GC pause hay mạng chậm có thể khiến hai bên cùng tin mình giữ lock. Khi cần đúng đắn thì dùng fencing token kèm kiểm tra ở tài nguyên, hoặc hệ thống đồng thuận như etcd hay ZooKeeper.",
    explanation: [
      "Kịch bản: client A lấy lock, bị GC pause 40 giây, lock hết hạn, client B lấy lock và ghi dữ liệu, rồi A tỉnh dậy vẫn tin mình giữ lock và ghi đè. Không thuật toán lock nào chỉ dựa vào TTL ngăn được điều này, vì A không biết mình đã bị dừng.",
      "Fencing token: mỗi lần cấp lock trả về một số tăng dần. Tài nguyên (DB, storage) ghi nhớ token lớn nhất đã thấy và từ chối ghi kèm token nhỏ hơn. Trong ví dụ trên, A với token 33 bị từ chối vì B đã ghi với token 34. Redis không có sẵn cơ chế này, còn etcd có revision và ZooKeeper có zxid dùng được.",
      "Thực tế: phân biệt lock để tránh làm trùng việc (chạy cron một lần, Redis đơn là đủ, trùng thỉnh thoảng thì chấp nhận được) với lock bảo vệ tính đúng (cần fencing hoặc dời đảm bảo xuống DB bằng ràng buộc unique, optimistic locking, SELECT FOR UPDATE).",
    ],
    followUps: [
      {
        question: "Fencing token được kiểm tra ở đâu?",
        answer: "Ở chính tài nguyên được bảo vệ: database hay storage lưu token lớn nhất đã chấp nhận và từ chối mọi lần ghi kèm token nhỏ hơn (ví dụ UPDATE ... WHERE last_token < ?). Nếu tài nguyên không hỗ trợ kiểm tra này thì fencing không có tác dụng.",
      },
      {
        question: "etcd hỗ trợ distributed lock thế nào?",
        answer: "Dùng lease (có TTL và phải gia hạn) cùng giao dịch so sánh và đặt trên một key. Revision của key là số tăng dần toàn cục, dùng được làm fencing token. Thư viện concurrency của etcd có sẵn Mutex và bầu leader.",
      },
      {
        question: "Có thể tránh hẳn distributed lock không?",
        answer: "Thường có thể: dùng ràng buộc unique hay cập nhật có điều kiện trong DB, thiết kế idempotent, phân vùng công việc theo key để mỗi worker sở hữu một phần (Kafka partition), hay dùng hàng đợi với SKIP LOCKED. Lock phân tán nên là lựa chọn cuối.",
      },
    ],
  },
  {
    id: "infra-senior-05",
    level: "senior",
    section: "Redis patterns",
    topics: ["redis", "transactions", "multi", "watch", "lua"],
    question: "MULTI/EXEC, WATCH và script Lua trong Redis khác nhau thế nào? Transaction của Redis có rollback không?",
    answer: "MULTI/EXEC xếp hàng các lệnh và chạy liền một mạch, không bị xen ngang, nhưng không có rollback: một lệnh lỗi lúc chạy thì các lệnh khác vẫn được thực thi. WATCH thêm khóa lạc quan: EXEC bị hủy nếu key được theo dõi đã đổi. Lua chạy logic có điều kiện một cách nguyên tử ngay trên server, thường là lựa chọn gọn nhất.",
    explanation: [
      "Trong MULTI, không đọc được giá trị để ra quyết định giữa chừng, vì lệnh chỉ được xếp hàng. Muốn 'đọc rồi ghi có điều kiện' thì phải WATCH key, GET ở ngoài, MULTI, SET, EXEC, và retry nếu EXEC trả null. Cách này tốn nhiều round-trip và có thể retry liên tục khi tranh chấp cao.",
      "Script Lua (EVAL, hoặc FUNCTION từ Redis 7) gói cả đọc lẫn ghi trong một lần thực thi nguyên tử, ít round-trip. Đổi lại, script chạy lâu sẽ chặn cả server, nên phải giữ script ngắn, không lặp trên tập lớn. Trong Cluster, mọi key script dùng phải truyền qua KEYS và nằm cùng slot.",
      "Không có rollback là do triết lý của Redis: lỗi trong transaction thường là lỗi lập trình (sai kiểu dữ liệu), nên được phát hiện khi phát triển. Nếu cần tính nguyên tử theo kiểu 'tất cả hoặc không gì cả' với kiểm tra phức tạp, hãy viết kiểm tra trong Lua trước khi ghi.",
    ],
    followUps: [
      {
        question: "Redis Functions (Redis 7) khác EVAL thế nào?",
        answer: "Functions được nạp và lưu trên server như một thư viện có tên, được replicate và persist, gọi bằng FCALL. EVAL gửi mã script mỗi lần (hay dùng EVALSHA với cache). Functions dễ quản lý phiên bản và triển khai hơn.",
      },
      {
        question: "Script Lua chạy quá lâu thì sao?",
        answer: "Redis bị chặn suốt thời gian chạy. Quá lua-time-limit (busy-reply-threshold), Redis trả lỗi BUSY cho client khác và chỉ cho phép SCRIPT KILL (nếu script chưa ghi gì) hay SHUTDOWN NOSAVE. Giữ script ngắn và không lặp trên tập lớn.",
      },
      {
        question: "WATCH có hoạt động tốt khi tranh chấp cao không?",
        answer: "Không, mỗi lần key bị đổi thì EXEC thất bại và phải thử lại, nên với nhiều client cùng sửa một key, tỉ lệ thất bại rất cao. Script Lua thực thi nguyên tử không cần retry là lựa chọn tốt hơn.",
      },
    ],
  },
  {
    id: "infra-senior-06",
    level: "senior",
    section: "Redis patterns",
    topics: ["redis", "streams", "pubsub", "messaging"],
    question: "Redis Pub/Sub, Redis Streams và Kafka khác nhau thế nào? Khi nào Redis Streams là đủ?",
    answer: "Pub/Sub chỉ đẩy message tới subscriber đang kết nối, không lưu lại, ai mất kết nối là mất message. Streams lưu log có ID, có consumer group, ack và cơ chế nhận lại message chưa xử lý (pending list). Kafka là log phân tán bền vững trên đĩa, retention dài, throughput rất lớn, replay tốt. Streams đủ cho hàng đợi vừa phải khi đã có sẵn Redis và dữ liệu vừa bộ nhớ.",
    explanation: [
      "Pub/Sub hợp với tín hiệu tạm thời: invalidate cache cục bộ trên mọi instance, đẩy thông báo realtime tới các node WebSocket. Mất một vài message thì không sao.",
      "Streams: XADD để ghi, XREADGROUP để đọc theo nhóm, XACK để xác nhận. Message chưa được ack nằm trong pending entries list, và XAUTOCLAIM chuyển message của consumer đã chết sang consumer khác. Cần giới hạn độ dài stream (MAXLEN) vì dữ liệu nằm trong RAM.",
      "Chọn Kafka khi: cần lưu nhiều ngày và replay, nhiều nhóm tiêu thụ độc lập, throughput hàng trăm MB mỗi giây, hệ sinh thái như Connect, CDC hay stream processing. Chọn Streams khi: tải vừa phải, muốn ít thành phần hạ tầng, và chấp nhận đảm bảo độ bền của Redis.",
    ],
    example: String.raw`XADD orders * id 42 status paid
XGROUP CREATE orders billing $ MKSTREAM
XREADGROUP GROUP billing worker-1 COUNT 10 BLOCK 5000 STREAMS orders >
XACK orders billing 1732500000000-0
XAUTOCLAIM orders billing worker-2 60000 0-0 COUNT 10`,
    followUps: [
      {
        question: "Pending entries list (PEL) của Redis Streams là gì?",
        answer: "Danh sách message đã giao cho consumer trong group nhưng chưa được XACK. Dùng XPENDING để xem message nào đang treo và của ai, và XAUTOCLAIM để chuyển message treo quá lâu cho consumer khác xử lý.",
      },
      {
        question: "Giới hạn kích thước Stream thế nào?",
        answer: "XADD với MAXLEN ~ N (dấu ~ cho phép cắt gần đúng, hiệu quả hơn) hay MINID để giữ theo thời gian. Không giới hạn thì Stream tăng mãi và chiếm hết RAM.",
      },
      {
        question: "Redis Pub/Sub có đảm bảo giao nhận không?",
        answer: "Không: message chỉ tới subscriber đang kết nối tại thời điểm publish, không lưu lại, subscriber chậm có thể bị ngắt khi buffer đầy. Dùng cho tín hiệu tạm thời, không dùng cho dữ liệu không được mất.",
      },
    ],
  },

  // ---------- 4. Kafka cơ bản ----------
  {
    id: "infra-middle-12",
    level: "middle",
    section: "Kafka cơ bản",
    topics: ["kafka", "rabbitmq", "log", "queue"],
    question: "Kafka khác message queue truyền thống như RabbitMQ thế nào?",
    answer: "Kafka là log phân tán chỉ ghi nối thêm: message được giữ lại theo thời gian retention bất kể đã đọc chưa, mỗi consumer group tự quản lý vị trí đọc (offset), nên replay được và nhiều nhóm đọc độc lập. RabbitMQ là broker hàng đợi: message bị xóa sau khi được ack, có định tuyến linh hoạt (exchange, routing key), ưu tiên, TTL theo message, và hợp với giao việc kiểu task queue.",
    explanation: [
      "Kafka mạnh ở: throughput rất cao, thứ tự theo partition, lưu dài hạn và replay (sửa bug consumer rồi xử lý lại), event streaming, CDC, phân tích. Hạn chế: song song tối đa bằng số partition, không có ack hay retry theo từng message (một message lỗi có thể chặn partition nếu không có chiến lược riêng), không có hàng đợi ưu tiên.",
      "RabbitMQ mạnh ở: phân phối việc tới nhiều worker theo từng message, retry và dead letter theo message, định tuyến phức tạp, độ trễ thấp với tải vừa phải. Hạn chế: không phải nơi lưu lịch sử sự kiện, và hàng đợi dài tích tụ trong broker làm hiệu năng giảm.",
      "Câu trả lời tốt nêu được tiêu chí chọn: cần lịch sử và replay, nhiều bên tiêu thụ cùng một luồng sự kiện thì chọn Kafka. Cần hàng đợi tác vụ với retry, ưu tiên, định tuyến từng message thì RabbitMQ (hoặc SQS) thường đơn giản hơn.",
    ],
    followUps: [
      {
        question: "SQS so với Kafka và RabbitMQ thì sao?",
        answer: "SQS là hàng đợi managed hoàn toàn, không phải vận hành, scale tự động, có visibility timeout và DLQ, nhưng không có replay, thứ tự chỉ với FIFO queue (throughput giới hạn), và gắn với AWS. Hợp với giao việc đơn giản trên AWS.",
      },
      {
        question: "Có thể dùng Kafka làm hàng đợi tác vụ không?",
        answer: "Được, nhưng mỗi partition chỉ một consumer trong group, nên song song bị giới hạn bởi số partition, và một message chậm chặn các message sau trong partition. Kafka 4.0 có share groups (KIP-932, giai đoạn early access) để hỗ trợ kiểu hàng đợi tốt hơn.",
      },
      {
        question: "RabbitMQ đảm bảo không mất message thế nào?",
        answer: "Publisher confirms (broker xác nhận đã nhận), queue durable và message persistent, quorum queue (replicate theo Raft) thay cho mirrored queue cũ, và consumer ack thủ công sau khi xử lý xong.",
      },
    ],
  },
  {
    id: "infra-middle-13",
    level: "middle",
    section: "Kafka cơ bản",
    topics: ["kafka", "performance", "sequential-io", "batching"],
    question: "Vì sao Kafka đạt throughput rất cao dù lưu trên đĩa? Partition được lưu trên đĩa ra sao (segment, index) và consumer tìm tới một offset bất kỳ thế nào?",
    answer: "Ghi đọc tuần tự trên log chỉ nối thêm (nhanh cả với HDD), tận dụng page cache của OS thay vì tự cache, gom message theo batch và nén theo batch, định dạng giống nhau trên đĩa và trên mạng để gửi bằng zero-copy (sendfile), và chia partition để song song hóa trên nhiều broker và đĩa.",
    explanation: [
      "Ghi tuần tự trên đĩa có thể nhanh hơn truy cập ngẫu nhiên trong bộ nhớ ở nhiều trường hợp. Kafka không cập nhật tại chỗ, không có index phức tạp cho từng message, chỉ có index thưa từ offset sang vị trí file.",
      "Batching là đòn bẩy lớn nhất: producer gom nhiều message (theo batch.size và linger.ms) thành một request, nén cả batch (lz4, zstd), broker ghi nguyên batch, consumer đọc nguyên batch. Chi phí trên mỗi message giảm hàng trăm lần.",
      "Hệ quả khi cấu hình: tăng linger.ms vài mili giây và bật nén thường tăng throughput đáng kể với chi phí latency rất nhỏ. Consumer đọc kịp đầu log thì đọc từ page cache. Consumer đọc lại dữ liệu cũ thì phải đọc đĩa và có thể làm giảm page cache cho người khác.",
      "Mỗi partition là một thư mục gồm nhiều segment (mặc định 1GB hay theo thời gian), mỗi segment có file .log chứa các batch, cùng .index (offset sang vị trí byte) và .timeindex (thời gian sang offset) dạng thưa. Tìm offset: chọn segment theo tên (offset đầu tiên), tìm nhị phân trong index, rồi đọc tuần tự một đoạn ngắn. Retention và compaction làm việc theo segment, nên segment đang ghi không bị xóa hay compact.",
    ],
    followUps: [
      {
        question: "Vì sao retention.ms ngắn nhưng dữ liệu vẫn được giữ lâu hơn?",
        answer: "Chỉ segment đã đóng mới bị xóa. Nếu segment.ms hay segment.bytes lớn (mặc định 7 ngày hay 1GB), segment đang ghi chứa dữ liệu cũ hơn retention nhưng chưa thể xóa. Giảm segment.ms cho topic cần retention ngắn chính xác hơn.",
      },
      {
        question: "Consumer đọc dữ liệu cũ ảnh hưởng thế nào tới broker?",
        answer: "Dữ liệu cũ không còn trong page cache nên phải đọc từ đĩa, làm tăng I/O và có thể đẩy dữ liệu mới ra khỏi page cache, ảnh hưởng consumer khác. Tiered storage (Kafka 3.6 trở lên) chuyển segment cũ lên object storage.",
      },
      {
        question: "Tiered storage của Kafka là gì?",
        answer: "Segment cũ được chuyển lên object storage (S3), broker chỉ giữ phần gần đây trên đĩa local. Cho phép retention rất dài với chi phí thấp, broker nhỏ hơn và khôi phục nhanh hơn, đổi lại đọc dữ liệu cũ chậm hơn.",
      },
    ],
  },
  {
    id: "infra-middle-14",
    level: "middle",
    section: "Kafka cơ bản",
    topics: ["kafka", "offset", "commit", "auto-commit"],
    question: "Offset trong Kafka là gì? Commit offset tự động (enable.auto.commit) có rủi ro gì?",
    answer: "Offset là vị trí của message trong một partition. Consumer group lưu offset đã xử lý vào topic nội bộ __consumer_offsets để biết tiếp tục từ đâu sau khi restart hay rebalance. Auto commit định kỳ (mặc định mỗi 5 giây) commit offset của những gì đã poll, không phải những gì đã xử lý xong, nên có thể mất message (commit trước khi xử lý xong rồi crash) hoặc xử lý trùng.",
    explanation: [
      "Với auto commit, nếu bạn poll rồi đẩy message sang thread khác xử lý bất đồng bộ, offset có thể được commit trước khi xử lý xong. Crash lúc đó là mất message vĩnh viễn. Đây là lỗi phổ biến khi mới dùng Kafka.",
      "Để có at-least-once một cách rõ ràng: tắt auto commit, xử lý xong rồi mới commit (commitSync theo lô, hoặc commitAsync kèm commitSync khi đóng). Chấp nhận xử lý trùng khi crash giữa xử lý và commit, nên consumer phải idempotent.",
      "Offset được commit là offset của message tiếp theo cần đọc (offset cuối đã xử lý + 1). auto.offset.reset (earliest hoặc latest) quyết định đọc từ đâu khi group chưa có offset hoặc offset đã bị xóa do retention. Đặt sai sẽ bỏ qua dữ liệu hoặc xử lý lại toàn bộ lịch sử.",
    ],
    followUps: [
      {
        question: "commitSync và commitAsync khác nhau thế nào?",
        answer: "commitSync chặn tới khi broker xác nhận và tự retry, an toàn nhưng chậm. commitAsync không chặn và không retry (tránh commit cũ ghi đè commit mới). Mẫu phổ biến: commitAsync trong vòng lặp, commitSync khi đóng consumer hay khi bị thu hồi partition.",
      },
      {
        question: "auto.offset.reset=latest có rủi ro gì với consumer group mới?",
        answer: "Group mới (hay group có offset đã hết hạn) bắt đầu từ cuối log, bỏ qua mọi message hiện có. Với dữ liệu không được bỏ sót (consumer mới cần xử lý từ đầu), đặt earliest, hay khởi tạo offset tường minh.",
      },
      {
        question: "Offset của consumer group có bị xóa không?",
        answer: "Có: sau khi group không còn thành viên hoạt động trong khoảng offsets.retention.minutes (mặc định 7 ngày), offset đã commit bị xóa. Consumer quay lại sau đó sẽ bắt đầu theo auto.offset.reset.",
      },
    ],
  },
  {
    id: "infra-middle-15",
    level: "middle",
    section: "Kafka cơ bản",
    topics: ["kafka", "message-key", "partitioner", "ordering"],
    question: "Message key trong Kafka dùng để làm gì? Chọn key thế nào?",
    answer: "Key quyết định partition (băm key rồi chia theo số partition), nên mọi message cùng key vào cùng partition và giữ đúng thứ tự. Key cũng là cơ sở cho log compaction. Chọn key là id của thực thể cần giữ thứ tự (order_id, account_id), có phân phối đều, và không có giá trị chiếm phần lớn traffic.",
    explanation: [
      "Không có key thì producer rải message (sticky partitioner gom theo batch rồi đổi partition), phân phối đều nhưng không có thứ tự nào giữa các message liên quan. Phù hợp với log hay metric độc lập.",
      "Key lệch tạo hot partition: dùng tenant_id làm key khi một tenant chiếm 50% traffic thì một partition và một consumer gánh nửa hệ thống, consumer lag tăng mãi trong khi các consumer khác rảnh. Cần key chi tiết hơn (tenant_id kết hợp entity_id) nếu thứ tự chỉ cần ở mức thực thể.",
      "Tăng số partition làm thay đổi ánh xạ key sang partition: message mới của cùng key có thể sang partition khác trong khi message cũ chưa xử lý xong, nên thứ tự tạm thời bị phá. Hãy chọn số partition có dư địa ngay từ đầu cho topic cần thứ tự.",
    ],
    followUps: [
      {
        question: "Sticky partitioner là gì?",
        answer: "Khi message không có key, producer gửi liên tục vào một partition cho tới khi batch đầy hay hết linger.ms rồi mới đổi partition, thay vì rải từng message. Batch lớn hơn, ít request hơn, latency thấp hơn, mà phân bố tổng thể vẫn đều.",
      },
      {
        question: "Có thể tự viết partitioner không?",
        answer: "Có, implement interface Partitioner để chọn partition theo logic riêng, ví dụ tách tenant lớn ra nhiều partition. Phải đảm bảo mọi producer dùng cùng logic, nếu không cùng key có thể vào các partition khác nhau.",
      },
      {
        question: "Đổi định dạng key (như thêm tiền tố) ảnh hưởng gì?",
        answer: "Hash thay đổi nên cùng thực thể sẽ vào partition khác so với trước, phá thứ tự giữa message cũ và mới của thực thể đó. Thay đổi định dạng key cần kế hoạch như thay đổi số partition.",
      },
    ],
  },
  {
    id: "infra-middle-16",
    level: "middle",
    section: "Kafka cơ bản",
    topics: ["kafka", "retention", "log-compaction"],
    question: "Retention theo thời gian hay dung lượng và log compaction trong Kafka khác nhau thế nào?",
    answer: "Retention (retention.ms, retention.bytes) xóa nguyên segment cũ khi vượt thời gian hoặc dung lượng, bất kể nội dung. Log compaction (cleanup.policy=compact) giữ lại ít nhất message mới nhất cho mỗi key và xóa các bản cũ hơn. Kết quả là một bảng trạng thái hiện tại theo key có thể đọc lại từ đầu. Message có value null (tombstone) đánh dấu xóa key.",
    explanation: [
      "Topic sự kiện như click hay log dùng retention theo thời gian. Topic trạng thái như cấu hình, profile hay changelog của CDC dùng compaction: consumer mới đọc từ đầu là có trạng thái hiện tại của mọi key mà không cần lịch sử đầy đủ. Kafka Streams dùng compacted topic để khôi phục state store.",
      "Compaction không tức thời: phần đầu log đang hoạt động chưa bị compact, nên consumer vẫn có thể thấy nhiều phiên bản của cùng key. Tombstone được giữ thêm một thời gian (delete.retention.ms) để consumer kịp thấy việc xóa, rồi mới bị dọn hẳn.",
      "Có thể kết hợp compact,delete: giữ bản mới nhất theo key nhưng xóa hẳn những key không cập nhật quá lâu. Retention cũng là giới hạn của việc replay: consumer bị dừng lâu hơn retention sẽ mất dữ liệu chưa đọc.",
    ],
    followUps: [
      {
        question: "Tombstone là gì và giữ bao lâu?",
        answer: "Message có key và value null, đánh dấu key đã bị xóa trong topic compacted. Được giữ thêm delete.retention.ms (mặc định 24 giờ) để consumer kịp thấy, sau đó bị xóa hẳn khỏi log.",
      },
      {
        question: "min.compaction.lag.ms dùng để làm gì?",
        answer: "Đảm bảo message được giữ nguyên ít nhất một khoảng thời gian trước khi có thể bị compact, để consumer đọc gần thời gian thực vẫn thấy mọi phiên bản trung gian nếu cần.",
      },
      {
        question: "Topic compacted có thể thay thế database không?",
        answer: "Có thể làm nguồn để dựng lại trạng thái hiện tại theo key (Kafka Streams, cache được khởi tạo từ topic), nhưng không truy vấn theo điều kiện, không có index phụ, và đọc toàn bộ để có trạng thái. Thường là nguồn đồng bộ chứ không thay database.",
      },
    ],
  },
  {
    id: "infra-middle-17",
    level: "middle",
    section: "Kafka cơ bản",
    topics: ["kafka", "consumer-lag", "monitoring"],
    question: "Consumer lag là gì? Lag tăng liên tục thì bạn điều tra và xử lý thế nào?",
    answer: "Lag là khoảng cách giữa offset mới nhất của partition và offset đã commit của consumer group, tức số message còn chờ xử lý. Lag tăng liên tục nghĩa là consumer xử lý chậm hơn tốc độ ghi. Cần xác định là toàn bộ partition hay chỉ vài partition (hot partition), consumer chậm vì đâu (downstream, CPU, retry), và có rebalance liên tục không.",
    explanation: [
      "Lag theo số message khó diễn giải. Lag theo thời gian (message cũ nhất chưa xử lý đã bao lâu) gắn trực tiếp với trải nghiệm người dùng ('email xác nhận trễ 15 phút'), nên đặt cảnh báo theo đó. Công cụ: kafka-consumer-groups --describe, Burrow, metric records-lag-max của consumer.",
      "Lag chỉ tăng ở một số partition là do key lệch hoặc message 'độc' bị retry mãi. Lag tăng ở mọi partition là do xử lý chậm: DB chậm, gọi API bên ngoài tuần tự, hoặc số consumer ít hơn số partition. Rebalance liên tục (do xử lý một lô vượt max.poll.interval.ms) làm việc xử lý dừng lặp đi lặp lại.",
      "Biện pháp: thêm consumer (tối đa bằng số partition), xử lý theo lô (ghi DB theo batch), song song hóa bên trong consumer theo key (giữ thứ tự theo key nhưng xử lý nhiều key cùng lúc), giảm max.poll.records khi mỗi message tốn nhiều thời gian, và tăng partition nếu thực sự cần thêm song song.",
    ],
    example: String.raw`kafka-consumer-groups.sh --bootstrap-server kafka:9092 \
  --describe --group billing
# GROUP   TOPIC   PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG
# billing orders  0          102341          102350          9
# billing orders  1          88012           154990          66978   <- hot partition`,
    followUps: [
      {
        question: "Consumer lag theo thời gian tính thế nào?",
        answer: "Lấy timestamp của message tại offset đã commit hay đang xử lý, so với thời gian hiện tại. Burrow, Kafka Lag Exporter hay metric records-lag kết hợp timestamp cung cấp chỉ số này.",
      },
      {
        question: "max.poll.interval.ms bị vượt thì chuyện gì xảy ra?",
        answer: "Consumer bị coi là chết và rời group, gây rebalance, partition của nó chuyển cho consumer khác, và message đã xử lý nhưng chưa commit bị xử lý lại. Giảm max.poll.records hay tăng giới hạn nếu xử lý mỗi lô lâu.",
      },
      {
        question: "Tăng số consumer có luôn giảm lag không?",
        answer: "Chỉ khi số consumer còn nhỏ hơn số partition và nút cổ chai nằm ở consumer. Nếu lag do downstream chậm (DB quá tải) thì thêm consumer chỉ làm downstream quá tải thêm. Nếu do hot partition thì consumer thêm không giúp được partition đó.",
      },
    ],
  },
  {
    id: "infra-senior-07",
    level: "senior",
    section: "Kafka cơ bản",
    topics: ["kafka", "partition-count", "capacity-planning"],
    question: "Chọn số partition cho một Kafka topic dựa trên những yếu tố nào? Quá nhiều partition có hại gì?",
    answer: "Dựa vào throughput mục tiêu chia cho throughput một consumer (hoặc một producer) xử lý được trên mỗi partition, số consumer song song cần có, và dư địa tăng trưởng vì tăng partition về sau làm phá thứ tự theo key. Quá nhiều partition làm tăng file handle và bộ nhớ trên broker, thời gian bầu leader khi failover, latency end-to-end, và thời gian rebalance.",
    explanation: [
      "Ước lượng: cần 100MB/s, một consumer xử lý được khoảng 10MB/s, vậy cần ít nhất 10 partition, cộng dư địa cho 2–3 năm, chọn khoảng 24–30. Với topic cần thứ tự theo key, nên chọn dư ngay từ đầu vì tăng sau gây xáo trộn ánh xạ key.",
      "Mỗi partition có replica, segment file, index, và leader phải được bầu lại khi broker chết. Hàng chục nghìn partition trên một cluster làm failover chậm và tốn tài nguyên controller. KRaft cải thiện đáng kể giới hạn này, nhưng không phải miễn phí.",
      "Không có số partition nào là đúng vĩnh viễn. Hãy đo throughput thực tế của consumer, theo dõi lag và mức sử dụng, và với topic không cần thứ tự thì có thể tăng partition khi cần mà không lo ngại nhiều.",
    ],
    followUps: [
      {
        question: "Có thể giảm số partition của topic không?",
        answer: "Không. Kafka chỉ cho phép tăng. Muốn giảm phải tạo topic mới với ít partition hơn và chuyển dữ liệu cùng producer, consumer sang.",
      },
      {
        question: "Số partition ảnh hưởng gì tới latency end-to-end?",
        answer: "Nhiều partition hơn nghĩa là producer gom batch theo từng partition nhỏ hơn và replication có nhiều luồng hơn, nên với acks=all latency có thể tăng. Cũng làm thời gian bầu leader khi broker chết lâu hơn.",
      },
      {
        question: "Một broker có thể chứa bao nhiêu partition?",
        answer: "Với KRaft, giới hạn thực tế cao hơn nhiều so với thời ZooKeeper (hàng nghìn partition mỗi broker, hàng trăm nghìn mỗi cluster), nhưng mỗi partition vẫn tốn file handle, bộ nhớ và thời gian khôi phục. Theo dõi và cân bằng lại khi cần.",
      },
    ],
  },

  // ---------- 5. Kafka độ tin cậy ----------
  {
    id: "infra-middle-18",
    level: "middle",
    section: "Kafka độ tin cậy",
    topics: ["kafka", "acks", "durability", "producer"],
    question: "Cấu hình producer Kafka cho độ bền và hiệu năng: acks (0, 1, all) kết hợp min.insync.replicas, retries và delivery timeout, idempotence, cùng batch.size, linger.ms và nén ảnh hưởng thế nào?",
    answer: "acks=0: không chờ xác nhận, nhanh nhất, mất message mà không biết. acks=1: chờ leader ghi, mất message nếu leader chết trước khi follower kịp sao chép. acks=all (mặc định từ Kafka 3.0): chờ mọi replica trong ISR xác nhận. Kết hợp với min.insync.replicas ≥ 2 thì message đã được ack sống sót khi một broker chết.",
    explanation: [
      "acks=all một mình chưa đủ: nếu ISR co lại chỉ còn leader (các follower bị tụt hậu), acks=all thực chất bằng acks=1. min.insync.replicas=2 khiến producer nhận lỗi NotEnoughReplicas thay vì âm thầm ghi vào một bản sao duy nhất. Cấu hình phổ biến cho dữ liệu quan trọng: replication.factor=3, min.insync.replicas=2, acks=all.",
      "Phía producer còn cần: retries đủ lớn với delivery.timeout.ms hợp lý, xử lý callback lỗi (đừng gửi kiểu fire-and-forget rồi bỏ qua Future), và flush hoặc đóng producer khi ứng dụng tắt để không mất batch đang chờ trong bộ nhớ.",
      "Đánh đổi latency: acks=all chờ follower chậm nhất trong ISR. Với log hay metric có thể chấp nhận mất, acks=1 cho latency thấp hơn. Hãy chọn theo từng topic dựa trên giá trị của dữ liệu.",
      "Hiệu năng: producer gom message theo partition vào batch, gửi khi đầy batch.size hay khi chờ quá linger.ms. Tăng linger.ms vài mili giây cho batch lớn hơn, ít request hơn, nén hiệu quả hơn, thường tăng throughput nhiều lần với latency gần như không đổi. Nén (lz4, zstd) làm trên cả batch, JSON thường giảm 3 tới 5 lần. buffer.memory giới hạn bộ nhớ chờ gửi, và khi đầy thì send() chặn tối đa max.block.ms, đây là backpressure về phía ứng dụng.",
    ],
    followUps: [
      {
        question: "delivery.timeout.ms là gì?",
        answer: "Tổng thời gian tối đa từ khi gọi send() tới khi nhận được thành công hay thất bại, gồm thời gian chờ trong batch, các lần retry và chờ response. Quá hạn thì callback nhận lỗi. Nên lớn hơn linger.ms cộng request.timeout.ms.",
      },
      {
        question: "max.in.flight.requests.per.connection ảnh hưởng thứ tự thế nào?",
        answer: "Số request chưa được xác nhận được phép gửi đồng thời trên một kết nối. Không có idempotence mà giá trị lớn hơn 1 thì retry có thể làm đảo thứ tự. Với idempotence bật, giá trị tối đa 5 vẫn đảm bảo thứ tự.",
      },
      {
        question: "Vì sao phải xử lý lỗi trong callback của send()?",
        answer: "send() là bất đồng bộ: trả về ngay, và lỗi (hết thời gian, không đủ replica) chỉ được báo trong callback hay Future. Bỏ qua callback nghĩa là mất message mà không ai biết.",
      },
    ],
  },
  {
    id: "infra-senior-08",
    level: "senior",
    section: "Kafka độ tin cậy",
    topics: ["kafka", "isr", "unclean-leader-election", "replication"],
    question: "ISR là gì? unclean.leader.election.enable đánh đổi điều gì?",
    answer: "ISR (in-sync replicas) là tập replica bắt kịp leader trong khoảng replica.lag.time.max.ms. Chỉ replica trong ISR mới được bầu làm leader khi leader chết, đảm bảo không mất message đã được ack. Bật unclean leader election cho phép replica ngoài ISR lên làm leader khi ISR trống: partition sẵn sàng trở lại nhanh hơn nhưng mất các message replica đó chưa có.",
    explanation: [
      "Mặc định unclean election tắt: nếu mọi replica trong ISR đều chết, partition không có leader và không đọc ghi được cho tới khi một replica trong ISR quay lại. Đó là lựa chọn nhất quán thay vì sẵn sàng (CP), phù hợp với dữ liệu tài chính.",
      "Bật unclean election là chọn sẵn sàng (AP): hợp với log hay metric, nơi mất một ít dữ liệu tốt hơn ngừng hoạt động. Consumer có thể thấy offset 'quay ngược', và các message đã ack biến mất.",
      "Theo dõi UnderReplicatedPartitions và UnderMinIsrPartitions. Đây là tín hiệu sớm của broker chậm, đĩa đầy hay mạng có vấn đề, trước khi chúng thành mất dữ liệu hoặc producer bị từ chối ghi.",
    ],
    followUps: [
      {
        question: "replica.lag.time.max.ms quyết định gì?",
        answer: "Follower không bắt kịp leader trong khoảng thời gian này bị loại khỏi ISR. Đặt quá ngắn thì ISR co giãn liên tục khi có dao động nhỏ, quá dài thì follower chậm vẫn được tính và làm chậm acks=all.",
      },
      {
        question: "Rack awareness giúp gì cho độ bền?",
        answer: "Với broker.rack được khai báo, Kafka đặt các replica của mỗi partition ở các rack hay availability zone khác nhau, nên mất cả một zone vẫn còn replica. Kết hợp min.insync.replicas để đảm bảo ghi đã có ở nhiều zone.",
      },
      {
        question: "Preferred leader election là gì?",
        answer: "Sau khi broker hồi phục, leader của các partition có thể dồn về một số broker. Kafka định kỳ chuyển leader về replica ưu tiên (replica đầu tiên trong danh sách) để cân bằng tải giữa các broker.",
      },
    ],
  },
  {
    id: "infra-senior-09",
    level: "senior",
    section: "Kafka độ tin cậy",
    topics: ["kafka", "idempotent-producer", "transactions", "exactly-once"],
    question: "Idempotent producer và Kafka transactions giải quyết vấn đề gì? Exactly-once của Kafka có phạm vi tới đâu?",
    answer: "Idempotent producer (mặc định bật từ Kafka 3.0) gắn producer id và số thứ tự cho mỗi batch, nên broker loại bỏ bản ghi trùng khi producer retry, và giữ đúng thứ tự kể cả khi có nhiều request đang bay. Transactions cho phép ghi nguyên tử vào nhiều partition cùng với việc commit offset của consumer. Exactly-once chỉ đúng trong vòng đọc Kafka, xử lý, ghi Kafka, không bao gồm side effect ra hệ thống ngoài.",
    explanation: [
      "Không có idempotence: producer gửi batch, broker ghi thành công nhưng ACK bị mất do timeout, producer retry, và message bị ghi hai lần. Với idempotence, broker nhận ra số thứ tự đã thấy và bỏ qua bản trùng.",
      "Mô hình consume-transform-produce: trong một transaction, ghi kết quả vào topic đầu ra và gửi offset đã xử lý của topic đầu vào (sendOffsetsToTransaction). Commit thì cả hai cùng có hiệu lực. Consumer phía sau đặt isolation.level=read_committed để không thấy dữ liệu của transaction đã hủy. Kafka Streams bật bằng processing.guarantee=exactly_once_v2.",
      "Ghi vào DB, gửi email hay gọi API trong lúc xử lý thì nằm ngoài phạm vi transaction của Kafka. Khi đó vẫn cần idempotency ở đích, như lưu offset cùng kết quả trong một transaction DB, hoặc dùng bảng các message id đã xử lý.",
    ],
    followUps: [
      {
        question: "transactional.id dùng để làm gì?",
        answer: "Định danh ổn định của producer qua các lần restart. Khi producer mới khởi tạo với cùng transactional.id, broker hủy transaction dở của phiên cũ và chặn producer cũ ghi tiếp (zombie fencing), đảm bảo không có hai phiên cùng ghi.",
      },
      {
        question: "Consumer với isolation.level=read_committed hành xử thế nào?",
        answer: "Chỉ đọc message của transaction đã commit, bỏ qua message của transaction bị hủy, và không đọc vượt qua transaction đang mở (last stable offset). Transaction mở lâu làm consumer bị chậm theo.",
      },
      {
        question: "Transactions có chi phí hiệu năng gì?",
        answer: "Thêm round-trip tới transaction coordinator, marker ghi vào mỗi partition khi commit, và consumer read_committed chờ transaction hoàn tất. Commit theo lô lớn giảm chi phí tương đối, nhưng tăng latency end-to-end.",
      },
    ],
  },
  {
    id: "infra-senior-10",
    level: "senior",
    section: "Kafka độ tin cậy",
    topics: ["kafka", "rebalance", "cooperative", "static-membership"],
    question: "Rebalance của consumer group gây ra vấn đề gì? Giảm tác động bằng cooperative rebalancing và static membership thế nào?",
    answer: "Khi consumer vào hoặc ra khỏi group, các partition được phân lại. Với giao thức eager cũ, mọi consumer nhả hết partition và dừng xử lý trong lúc rebalance (stop-the-world). Cooperative sticky assignor chỉ di chuyển những partition cần chuyển, các partition khác vẫn chạy. Static membership (group.instance.id) cho phép consumer restart nhanh mà không gây rebalance.",
    explanation: [
      "Nguyên nhân rebalance ngoài ý muốn: xử lý một lô lâu hơn max.poll.interval.ms nên consumer bị coi là chết, heartbeat trễ do GC pause dài, rolling deploy khiến từng pod rời rồi vào lại group (mỗi pod gây hai lần rebalance), hay autoscale liên tục.",
      "Static membership: mỗi pod có một group.instance.id cố định, ví dụ tên StatefulSet pod. Khi pod restart trong khoảng session.timeout.ms, nó lấy lại đúng partition cũ mà không kích hoạt rebalance. Rất hữu ích khi consumer có state cục bộ hoặc cache theo partition.",
      "Kafka 4.0 có giao thức consumer rebalance mới (KIP-848) chuyển việc phân công sang broker và làm rebalance tăng dần mặc định. Dù dùng giao thức nào, hãy commit offset khi partition bị thu hồi (ConsumerRebalanceListener.onPartitionsRevoked) để tránh xử lý trùng.",
    ],
    followUps: [
      {
        question: "session.timeout.ms và heartbeat.interval.ms quan hệ thế nào?",
        answer: "Consumer gửi heartbeat theo chu kỳ heartbeat.interval.ms (thường bằng một phần ba session timeout). Broker không nhận được heartbeat trong session.timeout.ms thì coi consumer đã chết. Heartbeat chạy ở thread nền nên khác với max.poll.interval.ms.",
      },
      {
        question: "onPartitionsRevoked nên làm gì?",
        answer: "Commit đồng bộ offset của những gì đã xử lý xong cho các partition sắp bị thu hồi, và dọn trạng thái cục bộ liên quan. Nếu không, consumer mới nhận partition sẽ xử lý lại những message đó.",
      },
      {
        question: "Rolling deploy gây bao nhiêu rebalance và giảm thế nào?",
        answer: "Với giao thức eager không có static membership, mỗi pod rời rồi vào lại gây hai lần rebalance, nhân với số pod. Static membership cùng session timeout đủ dài giúp pod khởi động lại mà không rebalance, và cooperative rebalancing giảm tác động của mỗi lần.",
      },
    ],
  },
  {
    id: "infra-senior-11",
    level: "senior",
    section: "Kafka độ tin cậy",
    topics: ["kafka", "schema-registry", "avro", "protobuf", "compatibility"],
    question: "Vì sao cần schema registry cho Kafka? Các chế độ tương thích backward, forward và full nghĩa là gì?",
    answer: "Topic là hợp đồng giữa nhiều producer và consumer được deploy độc lập. Schema registry lưu các phiên bản schema (Avro, Protobuf, JSON Schema) và chặn những thay đổi phá vỡ tương thích ngay khi producer đăng ký. Backward: consumer dùng schema mới đọc được dữ liệu cũ. Forward: consumer dùng schema cũ đọc được dữ liệu mới. Full: cả hai.",
    explanation: [
      "Không có schema, một producer đổi tên field trong JSON là mọi consumer phía sau lỗi âm thầm hoặc crash, và dữ liệu sai đã nằm trong topic, không sửa được vì log là bất biến. Với retention dài và replay, dữ liệu cũ tồn tại rất lâu, nên khả năng đọc nó quan trọng.",
      "Quy tắc an toàn (với Avro hay Protobuf): chỉ thêm field có giá trị mặc định, không xóa field bắt buộc, không đổi kiểu, không tái sử dụng số thứ tự field (Protobuf). Thứ tự deploy phụ thuộc chế độ: backward thì nâng consumer trước, forward thì nâng producer trước.",
      "Message chỉ mang id của schema (vài byte) thay vì cả schema, nên tiết kiệm dung lượng hơn JSON. Đưa kiểm tra tương thích vào CI để thay đổi phá vỡ bị chặn từ lúc code review chứ không phải lúc deploy.",
    ],
    followUps: [
      {
        question: "Avro, Protobuf và JSON Schema nên chọn cái nào?",
        answer: "Avro gọn và hệ sinh thái Kafka hỗ trợ tốt nhất, Protobuf mạnh về sinh code đa ngôn ngữ và dùng chung với gRPC, JSON Schema dễ đọc và hợp khi consumer muốn JSON nhưng payload lớn hơn. Chọn theo ngôn ngữ của đội và hệ sinh thái sẵn có.",
      },
      {
        question: "Subject naming strategy trong schema registry là gì?",
        answer: "Quyết định schema được đăng ký theo tên topic (TopicNameStrategy, một loại message mỗi topic), theo tên kiểu (RecordNameStrategy), hay kết hợp. Quan trọng khi một topic chứa nhiều loại event.",
      },
      {
        question: "Transitive compatibility khác compatibility thường thế nào?",
        answer: "Thường chỉ kiểm tra tương thích với phiên bản ngay trước. Transitive kiểm tra với mọi phiên bản cũ. Với retention dài và replay, nên dùng transitive vì consumer có thể phải đọc message ở bất kỳ phiên bản nào.",
      },
    ],
  },

  // ---------- 6. Kafka vận hành ----------
  {
    id: "infra-middle-20",
    level: "middle",
    section: "Kafka vận hành",
    topics: ["kafka", "kraft", "zookeeper"],
    question: "KRaft là gì và vì sao Kafka bỏ ZooKeeper?",
    answer: "KRaft là cơ chế quản lý metadata tích hợp ngay trong Kafka, dùng giao thức đồng thuận Raft giữa các controller. Nó thay thế ZooKeeper (bị loại bỏ hoàn toàn từ Kafka 4.0). Lợi ích: chỉ một hệ thống cần vận hành, metadata được lưu như một log nội bộ, failover controller nhanh hơn, và hỗ trợ số partition lớn hơn nhiều.",
    explanation: [
      "Với ZooKeeper, controller phải đọc toàn bộ metadata từ ZooKeeper khi được bầu, nên cluster lớn mất nhiều thời gian để phục hồi. Đội vận hành phải hiểu và giám sát hai hệ phân tán khác nhau, với hai bộ cấu hình bảo mật.",
      "Trong KRaft, metadata là một topic nội bộ được nhân bản giữa các controller (thường 3 hoặc 5 node, có thể tách riêng hoặc chung với broker). Broker theo dõi log metadata này. Controller mới đã có sẵn trạng thái nên chuyển giao gần như tức thời.",
      "Khi phỏng vấn, câu hỏi này kiểm tra bạn có cập nhật hệ sinh thái không. Nếu đang vận hành cluster cũ, cần kế hoạch migrate từ ZooKeeper sang KRaft (hỗ trợ ở các bản 3.x) trước khi nâng lên 4.x.",
    ],
    followUps: [
      {
        question: "Controller trong KRaft nên chạy chung với broker hay riêng?",
        answer: "Riêng (dedicated controller) được khuyến nghị cho production: tải của broker không ảnh hưởng controller, và khởi động lại broker không làm gián đoạn quorum. Chế độ chung hợp với cluster nhỏ hay môi trường dev.",
      },
      {
        question: "Vì sao cần 3 hoặc 5 controller?",
        answer: "Quorum Raft cần đa số để hoạt động: 3 controller chịu được mất 1, 5 chịu được mất 2. Số chẵn không thêm khả năng chịu lỗi mà còn tốn hơn.",
      },
      {
        question: "Migrate từ ZooKeeper sang KRaft diễn ra thế nào?",
        answer: "Kafka 3.x hỗ trợ chế độ di chuyển: thêm controller KRaft, sao chép metadata từ ZooKeeper, chuyển broker dần sang KRaft, rồi tắt ZooKeeper. Phải hoàn thành trước khi nâng lên 4.x vì 4.0 không còn hỗ trợ ZooKeeper.",
      },
    ],
  },
  {
    id: "infra-middle-21",
    level: "middle",
    section: "Kafka vận hành",
    topics: ["kafka", "replay", "offset-reset", "reprocessing"],
    question: "Sau khi sửa bug ở consumer, làm sao xử lý lại các message của 3 giờ qua trong Kafka?",
    answer: "Dừng consumer group, reset offset về thời điểm cần thiết (kafka-consumer-groups --reset-offsets --to-datetime, hoặc --shift-by), rồi khởi động lại. Điều kiện là dữ liệu còn trong retention và consumer xử lý idempotent, vì nhiều message trong khoảng đó đã được xử lý một lần.",
    explanation: [
      "Khả năng replay là một trong những lợi thế lớn nhất của Kafka so với queue truyền thống. Nhưng nó chỉ an toàn nếu xử lý lại không gây hậu quả kép: không gửi email hai lần, không trừ tiền hai lần. Hãy thiết kế idempotency từ đầu chứ không phải lúc cần replay.",
      "Một cách khác: tạo consumer group mới với tên khác, đọc từ một thời điểm, ghi kết quả vào nơi mới (ví dụ bảng mới), rồi chuyển đổi khi bắt kịp. Cách này không ảnh hưởng tới group đang chạy và dễ rollback hơn.",
      "Luôn chạy với --dry-run trước để xem offset mới của từng partition. Reset offset chỉ thực hiện được khi group không có thành viên nào đang hoạt động. Ghi lại thao tác vào runbook, vì đây là việc làm khi đang có sự cố và áp lực cao.",
    ],
    example: String.raw`kafka-consumer-groups.sh --bootstrap-server kafka:9092 \
  --group billing --topic orders \
  --reset-offsets --to-datetime 2026-11-25T06:00:00.000 --dry-run
# kiểm tra xong thì thay --dry-run bằng --execute`,
    followUps: [
      {
        question: "Có thể reset offset cho chỉ một partition không?",
        answer: "Có: dùng --topic orders:0,1 để chỉ định partition, hay --to-offset cho giá trị cụ thể. Hữu ích khi chỉ một partition gặp vấn đề (message độc) cần bỏ qua.",
      },
      {
        question: "Bỏ qua một message độc đang chặn partition thế nào?",
        answer: "Dừng group, reset offset của partition đó tới offset của message cộng 1 (--shift-by 1 tính từ vị trí hiện tại), rồi khởi động lại. Nên lưu lại message đó để điều tra và xử lý thủ công sau.",
      },
      {
        question: "Replay lớn có thể gây hại gì cho hệ thống phía sau?",
        answer: "Consumer xử lý dồn dập hàng giờ dữ liệu trong vài phút, có thể làm quá tải database đích, gửi lại thông báo hay webhook cho người dùng, hay vượt hạn mức của API bên thứ ba. Giới hạn tốc độ khi replay và tắt các side effect không mong muốn.",
      },
    ],
  },
  {
    id: "infra-middle-26",
    level: "middle",
    section: "Kafka vận hành",
    topics: ["kafka-connect", "debezium", "cdc", "integration"],
    question: "Kafka Connect là gì và khi nào nên dùng thay vì tự viết producer hay consumer?",
    answer: "Kafka Connect là framework chạy các connector để đưa dữ liệu vào Kafka (source: DB qua CDC với Debezium, file, API) và từ Kafka ra hệ thống khác (sink: Elasticsearch, S3, data warehouse). Nó lo sẵn việc phân tán công việc, quản lý offset, retry, chuyển đổi định dạng. Dùng khi tích hợp là việc 'di chuyển dữ liệu' chuẩn, không có logic nghiệp vụ phức tạp.",
    explanation: [
      "Debezium đọc WAL hay binlog của DB và phát mỗi thay đổi thành event có trạng thái trước và sau. Đây là cách đáng tin cậy để đồng bộ dữ liệu sang search index hay warehouse, hoặc cài đặt outbox pattern, mà không phải sửa code ứng dụng để ghi kép.",
      "Single Message Transforms cho phép biến đổi nhẹ (đổi tên field, lọc, định tuyến theo topic). Logic phức tạp hơn (join, tổng hợp, gọi service) nên nằm ở ứng dụng stream processing riêng (Kafka Streams, Flink) hoặc consumer tự viết.",
      "Vận hành Connect cũng có chi phí: cluster worker riêng, theo dõi trạng thái task (FAILED), quản lý phiên bản connector, và xử lý thay đổi schema. Với tích hợp một lần hay đơn giản, một consumer nhỏ tự viết có thể dễ hiểu hơn.",
    ],
    followUps: [
      {
        question: "Debezium snapshot ban đầu hoạt động thế nào?",
        answer: "Đọc toàn bộ dữ liệu hiện có của các bảng được chọn và phát event dạng read, ghi nhận vị trí log (LSN, binlog position) tại thời điểm đó, rồi tiếp tục phát thay đổi từ vị trí đó. Incremental snapshot cho phép snapshot lại mà không chặn luồng thay đổi.",
      },
      {
        question: "Single Message Transform nào hay dùng?",
        answer: "Đổi tên field, lọc bản ghi, định tuyến sang topic khác theo nội dung, và ExtractNewRecordState của Debezium để chỉ giữ trạng thái sau thay đổi thay vì cấu trúc before và after đầy đủ.",
      },
      {
        question: "Kafka Connect chạy ở chế độ distributed có lợi gì?",
        answer: "Nhiều worker chia nhau các task, tự phân công lại khi worker chết, cấu hình và offset lưu trong topic Kafka, quản lý qua REST API. Chế độ standalone chỉ dùng cho thử nghiệm.",
      },
    ],
  },
  {
    id: "infra-senior-12",
    level: "senior",
    section: "Kafka vận hành",
    topics: ["kafka", "retry-topic", "dead-letter", "non-blocking-retry"],
    question: "Thiết kế retry không chặn partition cho consumer Kafka thế nào?",
    answer: "Khi xử lý lỗi tạm thời, thay vì retry tại chỗ (chặn mọi message sau nó trong partition), publish message sang retry topic có độ trễ tăng dần (orders.retry.1m, .10m, .1h), commit offset gốc và đi tiếp. Consumer của retry topic chờ tới hạn rồi xử lý lại. Hết số lần thử thì chuyển sang DLQ kèm thông tin lỗi.",
    explanation: [
      "Retry tại chỗ với backoff là cách đơn giản nhất và giữ nguyên thứ tự, nhưng một downstream chậm làm cả partition đứng yên, lag tăng cho mọi khách hàng. Retry topic tách message lỗi ra để luồng chính tiếp tục chạy.",
      "Đánh đổi quan trọng là thứ tự: message lỗi bị đẩy ra sau, các message sau của cùng key có thể được xử lý trước. Nếu nghiệp vụ cần thứ tự theo key (cập nhật trạng thái đơn hàng), phải chặn cả key đó khi có message đang nằm trong retry (lưu danh sách key bị chặn), hoặc kiểm tra version khi áp dụng.",
      "Spring Kafka có sẵn @RetryableTopic. Kèm theo cần: header ghi số lần thử và lỗi gốc, giới hạn tổng thời gian, phân loại lỗi (lỗi vĩnh viễn đưa thẳng vào DLQ), và công cụ đưa message từ DLQ quay lại topic chính sau khi sửa lỗi.",
    ],
    followUps: [
      {
        question: "@RetryableTopic của Spring Kafka cấu hình những gì?",
        answer: "Số lần thử, backoff giữa các lần (tạo các topic retry tương ứng), loại exception nào được retry hay đưa thẳng vào DLT, và handler cho DLT. Spring tự tạo topic và consumer cho các tầng retry.",
      },
      {
        question: "Chặn cả key khi một message của key đó đang trong retry làm thế nào?",
        answer: "Lưu danh sách key đang có message trong retry (trong DB hay Redis). Consumer chính gặp message của key trong danh sách thì cũng chuyển sang hàng retry để giữ thứ tự, và gỡ key khỏi danh sách khi message cuối được xử lý.",
      },
      {
        question: "Retry tại chỗ có backoff dài có vấn đề gì?",
        answer: "Consumer không poll trong thời gian chờ, có thể vượt max.poll.interval.ms và gây rebalance. Dùng pause partition trong lúc chờ (vẫn poll để giữ heartbeat), hay giới hạn tổng thời gian retry tại chỗ thật ngắn.",
      },
    ],
  },
  {
    id: "infra-senior-13",
    level: "senior",
    section: "Kafka vận hành",
    topics: ["kafka", "large-messages", "claim-check"],
    question: "Cần gửi payload lớn (vài MB tới vài chục MB) qua Kafka thì nên làm gì?",
    answer: "Mặc định Kafka giới hạn message khoảng 1MB, và message lớn làm giảm hiệu năng toàn cluster (bộ nhớ, replication, page cache). Cách tốt nhất là claim-check: lưu payload lên object storage (S3) và chỉ gửi tham chiếu cùng metadata qua Kafka. Nếu bắt buộc gửi thẳng thì tăng đồng bộ giới hạn ở broker, topic, producer và consumer, và bật nén.",
    explanation: [
      "Các giới hạn phải tăng cùng nhau: message.max.bytes (broker) hoặc max.message.bytes (topic), max.request.size (producer), max.partition.fetch.bytes và fetch.max.bytes (consumer), replica.fetch.max.bytes. Thiếu một chỗ là lỗi ở nơi khó đoán, ví dụ follower không sao chép được.",
      "Claim-check: producer upload file và lấy URI, gửi message nhỏ chứa URI, checksum, kích thước. Consumer tải về khi cần. Cần quản lý vòng đời object (xóa sau retention), quyền truy cập, và xử lý trường hợp object chưa sẵn sàng hoặc đã bị xóa.",
      "Một lựa chọn khác là chia nhỏ payload thành nhiều chunk cùng key rồi ghép lại ở consumer, nhưng phức tạp và dễ lỗi khi rebalance giữa chừng. Đặt câu hỏi: dữ liệu lớn có thực sự cần đi qua event bus không, hay chỉ cần thông báo 'có file mới'?",
    ],
    followUps: [
      {
        question: "Nén có giúp với payload lớn không?",
        answer: "Có, payload JSON lớn thường nén được nhiều lần, nên có thể đưa message từ vượt giới hạn xuống dưới giới hạn. Nhưng giới hạn áp dụng cho batch sau nén, và broker vẫn phải xử lý dữ liệu lớn, nên không thay được claim-check khi payload thực sự lớn.",
      },
      {
        question: "Claim-check cần xử lý vòng đời object thế nào?",
        answer: "Đặt lifecycle rule xóa object sau thời gian retention của topic cộng biên an toàn, để consumer chậm hay replay vẫn tải được. Ghi checksum trong message để phát hiện object bị thay đổi.",
      },
      {
        question: "Message lớn ảnh hưởng gì tới consumer?",
        answer: "Tốn bộ nhớ khi fetch (max.partition.fetch.bytes phải đủ lớn), mỗi lần poll có thể chỉ lấy vài message, và xử lý chậm có thể vượt max.poll.interval.ms. Consumer cần cấu hình riêng cho topic có message lớn.",
      },
    ],
  },
  {
    id: "infra-senior-14",
    level: "senior",
    section: "Kafka vận hành",
    topics: ["kafka", "monitoring", "metrics", "operations"],
    question: "Những metric quan trọng nhất cần giám sát cho một Kafka cluster và các ứng dụng dùng nó là gì?",
    answer: "Broker: UnderReplicatedPartitions, UnderMinIsrPartitions, OfflinePartitionsCount, ActiveControllerCount (phải đúng 1), dung lượng đĩa, request latency và tỉ lệ bận của request handler hay network thread. Client: consumer lag (theo thời gian), tỉ lệ lỗi và retry của producer, tần suất rebalance. Kèm theo throughput vào và ra theo topic.",
    explanation: [
      "Đĩa đầy là sự cố Kafka phổ biến nhất: broker dừng ghi và có thể không khởi động lại được. Cảnh báo sớm (ví dụ 70% và 85%), biết retention của các topic lớn, và cẩn thận với topic không giới hạn retention.",
      "UnderReplicatedPartitions khác 0 kéo dài cho thấy follower không bắt kịp: broker quá tải, mạng chậm, hoặc đĩa chậm. Đây là trạng thái mà một broker chết tiếp theo có thể gây mất dữ liệu hoặc không ghi được (khi tụt dưới min.insync.replicas).",
      "Về phía ứng dụng: lag theo thời gian gắn với SLO nghiệp vụ, số message vào DLQ, thời gian xử lý mỗi message. Một dashboard tốt đặt metric của producer, broker và consumer cạnh nhau, để phân biệt nhanh lỗi nằm ở đâu.",
    ],
    followUps: [
      {
        question: "Metric RequestHandlerAvgIdlePercent thấp nghĩa là gì?",
        answer: "Các thread xử lý request của broker gần như luôn bận, broker đang quá tải về CPU hay chờ I/O. Request sẽ xếp hàng lâu hơn và latency của producer và consumer tăng.",
      },
      {
        question: "Cảnh báo dung lượng đĩa Kafka nên đặt thế nào?",
        answer: "Theo phần trăm và theo xu hướng: cảnh báo sớm khi qua khoảng 70%, khẩn cấp khi qua 85%, và dự báo thời gian tới khi đầy theo tốc độ ghi hiện tại. Biết trước những topic lớn nhất để giảm retention nhanh khi cần.",
      },
      {
        question: "Theo dõi phía client quan trọng thế nào so với phía broker?",
        answer: "Nhiều vấn đề chỉ thấy ở client: producer retry nhiều hay buffer đầy, consumer rebalance liên tục, xử lý chậm. Broker có thể khỏe mạnh trong khi ứng dụng đang gặp sự cố. Xuất metric của client (Micrometer, JMX) cùng dashboard với broker.",
      },
    ],
  },
  {
    id: "infra-senior-15",
    level: "senior",
    section: "Kafka vận hành",
    topics: ["kafka", "multi-region", "mirrormaker", "disaster-recovery"],
    question: "Thiết kế Kafka cho multi-region hoặc DR thế nào? MirrorMaker 2 giải quyết được gì và còn vấn đề gì?",
    answer: "Phổ biến nhất là mỗi region một cluster, sao chép topic cần thiết sang cluster kia bằng MirrorMaker 2 (hoặc Cluster Linking, Replicator). MM2 sao chép dữ liệu, cấu hình topic, và dịch offset của consumer group (checkpoint) để consumer chuyển region tiếp tục gần đúng chỗ cũ. Vấn đề còn lại: sao chép bất đồng bộ nên mất một ít dữ liệu khi failover, offset không khớp tuyệt đối nên có xử lý trùng, và phải tránh sao chép vòng.",
    explanation: [
      "Một cluster trải dài nhiều region (stretch cluster) cho RPO bằng 0 nhưng mọi lần ghi acks=all phải chờ qua WAN, latency tăng nhiều, và cần ít nhất ba vị trí để đảm bảo đa số. Chỉ phù hợp khi các region gần nhau.",
      "MM2 thêm tiền tố tên cluster nguồn vào topic (us-east.orders) để tránh vòng lặp khi sao chép hai chiều. Consumer khi failover phải đọc đúng topic đã đổi tên và dùng offset đã dịch. Cần diễn tập quy trình chuyển đổi, như mọi cơ chế DR khác.",
      "Quyết định cụ thể cho từng topic: topic nào cần ở cả hai region, producer ghi vào region nào (active-passive hay active-active theo khóa), consumer ở region dự phòng chạy sẵn hay chỉ bật khi failover. Mọi consumer phải idempotent vì trùng lặp sau failover là gần như chắc chắn.",
    ],
    followUps: [
      {
        question: "Offset translation của MirrorMaker 2 có chính xác tuyệt đối không?",
        answer: "Không. Offset ở cluster đích khác cluster nguồn, và checkpoint được ghi định kỳ, nên khi failover consumer có thể bắt đầu từ một vị trí hơi sớm hơn và xử lý lại một số message. Consumer phải idempotent.",
      },
      {
        question: "Cluster Linking (Confluent) khác MirrorMaker 2 thế nào?",
        answer: "Cluster Linking sao chép ở mức broker, giữ nguyên offset giữa hai cluster (không cần dịch), không cần chạy Kafka Connect, nhưng là tính năng thương mại. MM2 là mã nguồn mở và linh hoạt hơn trong việc đổi tên hay lọc topic.",
      },
      {
        question: "Active-active hai cluster Kafka có rủi ro gì?",
        answer: "Producer ở cả hai region ghi cùng loại dữ liệu, và sao chép hai chiều phải tránh vòng lặp (MM2 dùng tiền tố tên cluster). Consumer phải đọc cả topic gốc lẫn topic được sao chép để có đầy đủ dữ liệu, và thứ tự giữa hai nguồn không được đảm bảo.",
      },
    ],
  },
  {
    id: "infra-senior-17",
    level: "senior",
    section: "Kafka vận hành",
    topics: ["kafka-streams", "stream-processing", "state-store", "windowing"],
    question: "Kafka Streams (hay stream processing nói chung) giải quyết bài toán gì? Giải thích stateful processing với state store, windowing (tumbling, hopping, session), xử lý event đến muộn, và khi nào chọn Flink thay vì Kafka Streams.",
    answer: "Stream processing xử lý dữ liệu liên tục ngay khi đến: lọc, biến đổi, join các luồng, tổng hợp theo cửa sổ thời gian (doanh thu mỗi 5 phút, phát hiện gian lận theo chuỗi hành vi). Kafka Streams là thư viện nhúng trong ứng dụng Java, state lưu trong RocksDB cục bộ được backup bằng changelog topic, scale theo partition. Window chia luồng theo thời gian: tumbling (không chồng), hopping (chồng nhau), session (theo khoảng không hoạt động). Event đến muộn xử lý bằng grace period. Flink phù hợp hơn khi cần xử lý quy mô rất lớn, nhiều nguồn ngoài Kafka, SQL streaming, hay quản lý state phức tạp với checkpoint tập trung.",
    explanation: [
      "State store: mỗi instance giữ state của các partition nó xử lý (đếm theo key, kết quả tổng hợp) trong RocksDB, mọi thay đổi được ghi vào changelog topic (compacted). Instance chết thì instance khác khôi phục state từ changelog. Standby replica giữ sẵn bản sao để khôi phục nhanh.",
      "Thời gian sự kiện và thời gian xử lý: window nên dựa trên thời gian xảy ra của event (event time) chứ không phải lúc nó được xử lý. Event đến muộn (mạng chậm, thiết bị offline) được chấp nhận trong grace period, sau đó window đóng và kết quả cuối được phát ra. Phải đánh đổi giữa độ đầy đủ và độ trễ của kết quả.",
      "Join luồng với bảng (KStream-KTable) để làm giàu event bằng dữ liệu tham chiếu, join hai luồng trong một cửa sổ thời gian. Yêu cầu co-partitioning: hai topic phải có cùng số partition và cùng cách chia theo key, nếu không phải repartition (tốn thêm một topic trung gian).",
      "Khi nào không cần stream processing: tổng hợp có thể chấp nhận trễ vài phút tới vài giờ thì batch (SQL trên warehouse) đơn giản và rẻ hơn nhiều. Stream processing đáng giá khi kết quả phải gần thời gian thực và dữ liệu đến liên tục.",
    ],
    followUps: [
      {
        question: "Co-partitioning là gì và vì sao join cần nó?",
        answer: "Hai topic tham gia join phải có cùng số partition và cùng key được băm theo cùng cách, để các record cùng key nằm ở partition cùng số và được xử lý bởi cùng một task. Nếu không, Kafka Streams phải tạo topic repartition để chia lại dữ liệu.",
      },
      {
        question: "Watermark trong Flink là gì?",
        answer: "Tín hiệu cho biết hệ thống tin rằng không còn event nào có event time nhỏ hơn mốc đó sẽ đến. Window đóng khi watermark vượt qua thời điểm kết thúc của nó (cộng thời gian cho phép trễ). Cân bằng giữa chờ event muộn và độ trễ kết quả.",
      },
      {
        question: "Khôi phục state store lớn mất thời gian thế nào và giảm ra sao?",
        answer: "Đọc lại toàn bộ changelog topic có thể mất nhiều phút với state hàng chục GB, trong lúc đó partition không được xử lý. Standby replica, giữ state trên volume bền vững (StatefulSet), và compaction tốt cho changelog giúp giảm đáng kể.",
      },
    ],
  },
  {
    id: "infra-senior-18",
    level: "senior",
    section: "Kafka vận hành",
    topics: ["kafka-sizing", "partition-reassignment", "cruise-control", "rack-awareness"],
    question: "Định cỡ một Kafka cluster thế nào (số broker, đĩa, mạng) cho throughput và retention mục tiêu? Khi thêm broker mới, vì sao nó không tự nhận tải, và cân bằng lại partition an toàn ra sao?",
    answer: "Tính từ throughput ghi (MB/s) nhân hệ số replication và cộng throughput đọc (nhân số consumer group), so với khả năng mạng và đĩa của mỗi broker, cộng dư địa cho broker chết. Dung lượng bằng throughput ghi nhân replication nhân retention, cộng dư địa. Broker mới không tự nhận partition hiện có, chỉ nhận partition mới tạo. Phải chạy reassignment (kafka-reassign-partitions hay Cruise Control) để di chuyển replica, có giới hạn băng thông để không làm ảnh hưởng traffic đang chạy.",
    explanation: [
      "Ví dụ: ghi 100MB/s, replication 3 nên đĩa và mạng nội bộ phải chịu 300MB/s ghi. Ba consumer group đọc toàn bộ thì 300MB/s đọc ra mạng. Retention 7 ngày: 100MB/s × 86.400 × 7 × 3 khoảng 181TB. Chia cho số broker, giữ đĩa dưới khoảng 60–70% để còn chỗ khi một broker chết và replica của nó được dồn sang broker khác.",
      "Mạng thường là giới hạn trước CPU: mỗi MB ghi vào tạo thêm replication traffic và nhiều lần đọc ra. Với acks=all, latency phụ thuộc broker chậm nhất trong ISR, nên broker có đĩa hay mạng yếu kéo cả cluster.",
      "Reassignment di chuyển dữ liệu thật: một partition 500GB phải sao chép toàn bộ sang broker mới. Đặt throttle để giới hạn băng thông, di chuyển theo đợt, theo dõi UnderReplicatedPartitions và latency. Cruise Control tự đề xuất và thực hiện cân bằng dựa trên tải thực tế (đĩa, CPU, mạng) và ràng buộc rack.",
    ],
    followUps: [
      {
        question: "Vì sao không nên dùng đĩa mạng chậm hay chung đĩa với hệ thống khác cho Kafka?",
        answer: "Kafka dựa vào I/O tuần tự nhanh và ổn định. Đĩa chậm hay bị tranh chấp làm tăng latency ghi, follower tụt khỏi ISR, và producer acks=all chậm theo. Dùng đĩa riêng, throughput cao, và theo dõi độ trễ I/O.",
      },
      {
        question: "Throttle khi reassignment cấu hình thế nào?",
        answer: "Đặt leader.replication.throttled.rate và follower.replication.throttled.rate (hay tùy chọn --throttle của công cụ) giới hạn băng thông sao chép, và nhớ gỡ throttle sau khi xong, nếu không replication bình thường cũng bị giới hạn.",
      },
      {
        question: "Khi nào nên tách thành nhiều cluster Kafka thay vì một cluster lớn?",
        answer: "Khi các nhóm workload có yêu cầu khác nhau (độ bền, latency, bảo mật), muốn giới hạn phạm vi ảnh hưởng của sự cố, hay cluster quá lớn khó vận hành và nâng cấp. Đổi lại phải sao chép dữ liệu giữa các cluster khi cần chia sẻ.",
      },
    ],
  },
]);
