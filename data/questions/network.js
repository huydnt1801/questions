// Mạng & OS — thứ tự học: TCP/IP → HTTP → TLS & DNS → process/thread/bộ nhớ → I/O → Linux khi vận hành.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. TCP/IP ----------
  {
    id: "network-middle-01",
    level: "middle",
    section: "TCP/IP",
    topics: ["tcp", "udp"],
    question: "TCP và UDP khác nhau thế nào và khi nào chọn UDP? Bắt tay ba bước của TCP diễn ra ra sao, và chi phí bắt tay (TCP + TLS) ảnh hưởng gì tới latency của các lời gọi giữa service?",
    answer: "TCP hướng kết nối, đảm bảo dữ liệu đến đủ, đúng thứ tự, có kiểm soát luồng và tắc nghẽn. UDP chỉ gửi từng datagram độc lập, không bảo đảm gì, nhưng không có độ trễ bắt tay và không bị chặn bởi gói mất. Chọn UDP khi dữ liệu cũ mất giá trị (game, voice, video realtime), khi cần broadcast hoặc multicast, hoặc khi giao thức tầng trên tự lo độ tin cậy (DNS, QUIC).",
    explanation: [
      "TCP đánh số thứ tự từng byte, chờ ACK và gửi lại khi mất gói. Đổi lại, khi một gói mất thì mọi dữ liệu phía sau phải chờ gói đó được gửi lại (head-of-line blocking), dù ứng dụng không cần chúng theo thứ tự.",
      "Với cuộc gọi video, khung hình đến trễ 300ms còn tệ hơn là mất hẳn. Vì vậy các giao thức realtime chạy trên UDP và tự quyết định gói nào đáng gửi lại. QUIC (nền của HTTP/3) cũng chạy trên UDP để tự cài đặt độ tin cậy theo từng stream, tránh việc một stream mất gói làm nghẽn các stream khác.",
      "Đánh đổi khi dùng UDP: phải tự xử lý mất gói, trùng gói, sai thứ tự, kiểm soát tốc độ gửi để không làm nghẽn mạng, và giới hạn kích thước gói (tránh vượt MTU khoảng 1.500 byte để không bị phân mảnh). Một số firewall và mạng doanh nghiệp còn chặn UDP, nên cần đường dự phòng qua TCP.",
      "Bắt tay: client gửi SYN, server trả SYN-ACK, client gửi ACK, hai bên đồng bộ số thứ tự ban đầu rồi mới truyền dữ liệu. Mỗi kết nối mới tốn ít nhất 1 RTT, cộng 1 RTT với TLS 1.3 (2 RTT với TLS 1.2). Với RTT 100ms, một request HTTPS trên kết nối mới mất khoảng 300–400ms trước cả thời gian xử lý. Vì vậy tái sử dụng kết nối (keep-alive, pool) là tối ưu latency quan trọng nhất cho giao tiếp giữa service.",
    ],
    followUps: [
      {
        question: "TCP Fast Open và 0-RTT của TLS 1.3 giúp gì, có rủi ro gì?",
        answer: "Cho phép gửi dữ liệu ngay trong gói đầu tiên khi kết nối lại, bớt một RTT. Rủi ro là dữ liệu 0-RTT có thể bị phát lại (replay), nên chỉ dùng cho request idempotent. TCP Fast Open ít được dùng vì nhiều middlebox chặn.",
      },
      {
        question: "Vì sao DNS dùng UDP nhưng vẫn có lúc chuyển sang TCP?",
        answer: "Truy vấn DNS nhỏ, một hỏi một đáp, nên UDP tránh được chi phí bắt tay. Khi response quá lớn (vượt giới hạn, thường với DNSSEC hay nhiều bản ghi), server đặt cờ truncated và client hỏi lại qua TCP. Zone transfer cũng dùng TCP.",
      },
      {
        question: "MTU và phân mảnh ảnh hưởng gì tới ứng dụng?",
        answer: "Gói lớn hơn MTU của đường truyền (thường 1.500 byte, nhỏ hơn với VPN hay tunnel) bị phân mảnh hay bị bỏ nếu đặt cờ không phân mảnh. Path MTU discovery bị chặn bởi firewall chặn ICMP gây hiện tượng kết nối được nhưng treo khi truyền dữ liệu lớn.",
      },
    ],
  },
  {
    id: "network-middle-03",
    level: "middle",
    section: "TCP/IP",
    topics: ["tcp", "time-wait", "connection-close"],
    question: "Trạng thái TIME_WAIT là gì? Vì sao server hoặc client có thể có hàng chục nghìn socket TIME_WAIT?",
    answer: "Bên chủ động đóng kết nối giữ socket ở TIME_WAIT trong 2×MSL (trên Linux là 60 giây) để xử lý các gói đến trễ và đảm bảo ACK cuối cùng được nhận. Có nhiều TIME_WAIT thường là dấu hiệu kết nối ngắn hạn không được tái sử dụng.",
    explanation: [
      "TIME_WAIT ngăn gói cũ của kết nối trước bị hiểu nhầm là thuộc về một kết nối mới cùng bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích). Nó cũng đảm bảo nếu ACK cuối bị mất, bên kia gửi lại FIN thì vẫn có socket để trả lời.",
      "Vấn đề thực tế: một service gọi API khác mà mỗi request mở rồi đóng kết nối, ở 1.000 request mỗi giây thì có khoảng 60.000 socket TIME_WAIT tới cùng một đích. Dải cổng nguồn tạm (ephemeral, mặc định khoảng 28.000 cổng trên Linux) bị cạn, và kết nối mới thất bại với lỗi 'cannot assign requested address'.",
      "Cách sửa đúng là tái sử dụng kết nối (keep-alive, connection pool). Các tham số kernel như mở rộng ip_local_port_range hay bật net.ipv4.tcp_tw_reuse chỉ là giảm nhẹ. Không dùng tcp_tw_recycle, vì nó đã bị gỡ khỏi Linux do gây lỗi với client sau NAT.",
    ],
    example: String.raw`# Đếm socket theo trạng thái
ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c
# TIME_WAIT tới một đích cụ thể
ss -tan state time-wait dst 10.0.0.12 | wc -l`,
    followUps: [
      {
        question: "Bên nào vào trạng thái TIME_WAIT?",
        answer: "Bên chủ động đóng kết nối trước (gửi FIN đầu tiên). Nếu server luôn đóng kết nối, TIME_WAIT tích tụ ở server. Thiết kế để client đóng, hay dùng keep-alive, giúp phân bố gánh nặng hợp lý.",
      },
      {
        question: "CLOSE_WAIT tích tụ nhiều nghĩa là gì?",
        answer: "Bên kia đã đóng kết nối nhưng ứng dụng của bạn chưa gọi close() trên socket. Gần như luôn là lỗi trong code (rò rỉ kết nối, quên đóng response body), không phải vấn đề của kernel.",
      },
      {
        question: "Vì sao SO_REUSEADDR hữu ích khi restart server?",
        answer: "Cho phép bind lại cổng đang có kết nối cũ ở TIME_WAIT, để server restart ngay lập tức thay vì lỗi 'address already in use' trong khoảng 60 giây.",
      },
    ],
  },
  {
    id: "network-middle-04",
    level: "middle",
    section: "TCP/IP",
    topics: ["tcp", "flow-control", "congestion-control"],
    question: "Flow control và congestion control trong TCP khác nhau thế nào?",
    answer: "Flow control bảo vệ bên nhận: bên nhận quảng bá kích thước cửa sổ (receive window) để bên gửi không gửi nhanh hơn khả năng xử lý. Congestion control bảo vệ mạng: bên gửi tự giới hạn tốc độ (congestion window) dựa trên tín hiệu mất gói hoặc độ trễ, để không làm nghẽn đường truyền chung.",
    explanation: [
      "Tốc độ gửi thực tế bị giới hạn bởi giá trị nhỏ hơn giữa hai cửa sổ. Một ứng dụng đọc socket chậm (receive buffer đầy) làm cửa sổ nhận về 0 và bên gửi phải dừng. Đây là backpressure tự nhiên ở tầng TCP.",
      "Slow start: kết nối mới bắt đầu với cửa sổ nhỏ (khoảng 10 gói) rồi tăng nhanh. Vì vậy kết nối mới không đạt ngay băng thông tối đa, thêm một lý do để tái sử dụng kết nối. Thuật toán CUBIC là mặc định trên Linux. BBR ước lượng băng thông và RTT thay vì dựa vào mất gói, nên thường tốt hơn trên đường truyền xa có mất gói ngẫu nhiên.",
      "Hệ quả cho backend: truyền file lớn qua đường RTT cao cần bộ đệm socket đủ lớn (theo bandwidth-delay product). Throughput một kết nối bị chặn bởi cửa sổ chia cho RTT, nên tải song song nhiều kết nối có thể nhanh hơn một kết nối.",
    ],
    followUps: [
      {
        question: "Bandwidth-delay product là gì?",
        answer: "Băng thông nhân RTT, là lượng dữ liệu 'đang bay' cần có để tận dụng hết đường truyền. Đường 1 Gbps với RTT 100ms cần khoảng 12,5MB trong cửa sổ. Bộ đệm socket nhỏ hơn thì không đạt được băng thông tối đa.",
      },
      {
        question: "Nagle's algorithm và TCP_NODELAY liên quan gì tới latency?",
        answer: "Nagle gom các gói nhỏ lại trước khi gửi để giảm số gói, nhưng gây trễ cho giao thức gửi nhiều message nhỏ chờ phản hồi (đặc biệt khi kết hợp với delayed ACK). Hầu hết thư viện HTTP và RPC bật TCP_NODELAY để tắt Nagle.",
      },
      {
        question: "BBR khác CUBIC thế nào?",
        answer: "CUBIC giảm tốc khi phát hiện mất gói, nên hoạt động kém trên đường có mất gói ngẫu nhiên (Wi-Fi, di động) dù không nghẽn. BBR ước lượng băng thông và RTT tối thiểu để điều chỉnh tốc độ, thường cho throughput cao hơn và độ trễ hàng đợi thấp hơn.",
      },
    ],
  },
  {
    id: "network-middle-21",
    level: "middle",
    section: "TCP/IP",
    topics: ["ip", "cidr", "subnet", "private-network"],
    question: "CIDR như 10.0.0.0/16 nghĩa là gì? Vì sao cần lên kế hoạch dải IP khi thiết kế VPC hay mạng Kubernetes?",
    answer: "/16 nghĩa là 16 bit đầu là phần mạng, còn lại 16 bit cho host, tức khoảng 65.536 địa chỉ. Các dải private (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) không định tuyến ra internet. Lên kế hoạch trước để các mạng không chồng lấn khi cần kết nối với nhau (peering, VPN), và để không hết IP khi hệ thống lớn lên.",
    explanation: [
      "Chồng lấn dải IP là lỗi rất khó sửa về sau: hai VPC cùng dùng 10.0.0.0/16 thì không peering được, hay mạng văn phòng trùng dải với VPC thì VPN không định tuyến đúng. Đổi dải của một mạng đang chạy gần như là xây lại.",
      "Kubernetes tiêu thụ IP rất nhanh: với CNI kiểu AWS VPC CNI, mỗi pod lấy một IP thật của subnet. Một cluster vài trăm node, mỗi node vài chục pod, sẽ cần hàng chục nghìn IP. Subnet /24 (256 địa chỉ, trừ vài địa chỉ dự trữ) hết rất nhanh, và pod không khởi động được với lỗi khó hiểu.",
      "Thực hành: lập bảng phân bổ dải IP cho toàn tổ chức (theo môi trường, region, mục đích), chừa dư địa phát triển, và tách riêng dải cho pod và service của Kubernetes. Hiểu phép tính cơ bản: /24 có 256 địa chỉ, mỗi lần giảm 1 bit là gấp đôi.",
    ],
    followUps: [
      {
        question: "Dải IP private nào hay xung đột với Kubernetes hay Docker?",
        answer: "Docker mặc định dùng 172.17.0.0/16 cho bridge, nhiều CNI và dịch vụ cloud dùng dải 10.x hay 100.64.0.0/10. Nếu mạng văn phòng hay VPC trùng các dải này, container không truy cập được hệ thống trùng dải. Cấu hình rõ ràng dải của Docker và cluster.",
      },
      {
        question: "Một subnet /24 trên AWS có bao nhiêu IP dùng được?",
        answer: "256 trừ 5 địa chỉ AWS giữ lại (địa chỉ mạng, router, DNS, dự trữ, broadcast), còn 251. Với Kubernetes dùng VPC CNI, con số này nhanh chóng trở thành giới hạn số pod.",
      },
      {
        question: "CGNAT dải 100.64.0.0/10 là gì?",
        answer: "Dải dành cho NAT cấp nhà mạng (carrier-grade NAT), thường được dùng lại trong cloud cho mạng pod hay overlay để tránh xung đột với dải private phổ biến. Cần lưu ý khi tích hợp với hệ thống cũng dùng dải này.",
      },
    ],
  },
  {
    id: "network-senior-01",
    level: "senior",
    section: "TCP/IP",
    topics: ["tcp", "keepalive", "idle-timeout", "nat"],
    question: "Vì sao kết nối dài hạn (DB pool, gRPC, WebSocket) đôi khi 'chết im lặng' sau một thời gian không dùng? Phòng tránh thế nào?",
    answer: "Các thiết bị ở giữa như NAT, firewall, load balancer có idle timeout (AWS NLB 350 giây, nhiều firewall vài phút). Hết hạn, chúng xóa trạng thái mà không báo cho hai đầu. Lần gửi tiếp theo thì treo tới khi timeout hoặc nhận RST. Phòng tránh bằng keepalive ngắn hơn idle timeout, giới hạn tuổi thọ kết nối, và timeout ở tầng ứng dụng.",
    explanation: [
      "Triệu chứng điển hình: sau một đêm ít traffic, những request đầu tiên buổi sáng bị treo hàng chục giây hoặc lỗi 'connection reset', rồi mọi thứ bình thường trở lại. Đó là các kết nối trong pool đã bị thiết bị ở giữa xóa.",
      "TCP keepalive mặc định trên Linux chỉ bắt đầu thăm dò sau 2 giờ, quá muộn so với idle timeout thực tế. Cần đặt riêng cho socket (TCP_KEEPIDLE vài chục giây) hoặc dùng ping ở tầng ứng dụng (HTTP/2 PING, WebSocket ping, gRPC keepalive).",
      "Cấu hình pool: thời gian idle tối đa và tuổi thọ tối đa của kết nối (ConnMaxLifetime, maxLifetime của HikariCP) nhỏ hơn idle timeout của mạng, kiểm tra kết nối trước khi dùng nếu cần, và retry an toàn khi lỗi do kết nối cũ. Ghi nhận idle timeout của từng thành phần mạng vào tài liệu kiến trúc.",
    ],
    followUps: [
      {
        question: "TCP keepalive và application-level ping khác nhau thế nào?",
        answer: "TCP keepalive do kernel gửi gói rỗng, chỉ chứng minh kết nối TCP còn sống, cấu hình theo socket. Ping ở tầng ứng dụng (HTTP/2 PING, WebSocket ping) chứng minh cả ứng dụng phía bên kia còn phản hồi, và đi qua được proxy L7 vốn không chuyển tiếp keepalive TCP.",
      },
      {
        question: "Vì sao connection pool nên có maxLifetime ngắn hơn idle timeout của mạng?",
        answer: "Kết nối bị pool đóng và mở lại một cách chủ động trước khi thiết bị ở giữa âm thầm xóa trạng thái, nên ứng dụng không bao giờ dùng phải kết nối chết. Đồng thời giúp cân bằng lại kết nối sau failover hay khi backend thay đổi.",
      },
      {
        question: "Phát hiện kết nối chết nhanh khi bên kia mất điện đột ngột thế nào?",
        answer: "Không có FIN hay RST nào được gửi, nên chỉ phát hiện khi gửi dữ liệu và hết số lần retransmit (có thể vài phút), hoặc qua keepalive. Đặt TCP_USER_TIMEOUT hay timeout ở tầng ứng dụng để phát hiện trong vài giây.",
      },
    ],
  },
  {
    id: "network-senior-02",
    level: "senior",
    section: "TCP/IP",
    topics: ["load-balancing", "long-lived-connections", "grpc"],
    question: "Vì sao load balancer L4 phân phối tải không đều với gRPC hoặc HTTP/2, và xử lý thế nào?",
    answer: "L4 cân bằng theo kết nối, không theo request. gRPC và HTTP/2 ghép mọi request lên một vài kết nối dài hạn, nên mỗi client gắn chặt với một backend. Thêm backend mới cũng không nhận được tải cho tới khi client mở kết nối mới. Cần cân bằng ở L7 (theo request) hoặc ở phía client.",
    explanation: [
      "Ví dụ: 10 pod client, mỗi pod một kết nối gRPC tới service phía sau có 20 pod. Tối đa chỉ 10 pod phía sau nhận traffic, 10 pod còn lại ngồi chơi. Khi autoscale thêm pod, pod mới không nhận gì. Rolling deploy dồn hết kết nối về những pod khởi động trước.",
      "Các giải pháp: proxy L7 hiểu HTTP/2 (Envoy, service mesh, ALB với gRPC) phân phối từng request. Client-side load balancing: client phân giải toàn bộ địa chỉ backend (headless service trong Kubernetes) và tự round-robin giữa nhiều kết nối. Hoặc giới hạn tuổi thọ kết nối ở server (MaxConnectionAge trong gRPC) để client định kỳ kết nối lại và phân bố lại.",
      "Cùng vấn đề này xảy ra với WebSocket và DB connection pool. Phân bố tải theo kết nối chỉ đều khi kết nối ngắn hoặc số lượng lớn. Hãy theo dõi số request mỗi giây theo từng pod phía sau, không chỉ nhìn tổng.",
    ],
    followUps: [
      {
        question: "MaxConnectionAge của gRPC server hoạt động thế nào?",
        answer: "Server gửi GOAWAY cho kết nối đã tồn tại quá thời gian quy định, client mở kết nối mới (có thể tới backend khác) và hoàn tất request đang dở trên kết nối cũ trong khoảng MaxConnectionAgeGrace. Nhờ vậy tải được phân bố lại định kỳ.",
      },
      {
        question: "Client-side load balancing cần gì từ hạ tầng?",
        answer: "Danh sách địa chỉ của mọi backend (headless service trả về mọi pod IP qua DNS, hay xDS từ control plane), cập nhật khi backend thay đổi, và health check để loại backend lỗi. Client phải đọc lại DNS định kỳ.",
      },
      {
        question: "Phát hiện phân bố tải không đều thế nào?",
        answer: "Vẽ biểu đồ request mỗi giây và CPU theo từng pod của service phía sau. Một vài pod cao vượt trội trong khi pod khác gần như rảnh là dấu hiệu cân bằng theo kết nối dài hạn.",
      },
    ],
  },

  // ---------- 2. HTTP ----------
  {
    id: "network-middle-05",
    level: "middle",
    section: "HTTP",
    topics: ["http", "request-flow", "dns", "tls"],
    question: "Điều gì xảy ra từ lúc gõ một URL vào trình duyệt tới khi trang hiển thị?",
    answer: "Phân giải DNS ra địa chỉ IP, mở kết nối TCP (hoặc QUIC), bắt tay TLS, gửi HTTP request qua các lớp CDN, load balancer, reverse proxy tới ứng dụng, ứng dụng xử lý (có thể gọi DB, cache, service khác) rồi trả response. Trình duyệt parse HTML, tải thêm CSS, JS, ảnh, rồi dựng và vẽ trang.",
    explanation: [
      "Câu hỏi này không có đáp án duy nhất, mà dùng để xem bạn đào sâu được tới đâu. Hãy trình bày khung tổng thể trước, rồi chủ động đi sâu vào phần mạnh nhất của bạn. Với backend, đó thường là phía server: load balancer chọn backend, reverse proxy kết thúc TLS, ứng dụng dùng connection pool tới DB, cache.",
      "Các chi tiết thể hiện hiểu biết thật: DNS có nhiều tầng cache (trình duyệt, OS, resolver) và TTL. Có HSTS thì trình duyệt tự đổi sang https. CDN có thể trả luôn response nếu có cache. HTTP/2 ghép nhiều tài nguyên trên một kết nối. Có thể chỉ ra chỗ tốn thời gian nhất bằng tab Network (DNS, connect, TLS, TTFB, download).",
      "Gắn với kinh nghiệm thực tế: chỗ nào bạn từng gặp sự cố (DNS TTL quá dài khi chuyển server, chứng chỉ hết hạn, timeout ở load balancer). Câu trả lời có trải nghiệm thật luôn thuyết phục hơn danh sách học thuộc.",
    ],
    followUps: [
      {
        question: "HSTS làm thay đổi gì trong luồng này?",
        answer: "Trình duyệt đã nhận header Strict-Transport-Security (hay domain nằm trong preload list) sẽ tự chuyển http sang https trước khi gửi bất kỳ request nào, tránh lần redirect đầu tiên qua http có thể bị tấn công man-in-the-middle.",
      },
      {
        question: "Time to first byte (TTFB) gồm những gì?",
        answer: "Thời gian từ khi gửi request tới khi nhận byte đầu tiên của response: gồm thời gian mạng một chiều tới server, thời gian qua các tầng proxy, thời gian xử lý của ứng dụng, và thời gian mạng quay lại. TTFB cao mà mạng nhanh thì vấn đề thường ở server.",
      },
      {
        question: "Có cách nào biết request đi qua những tầng nào trên đường tới backend?",
        answer: "Header Via hay X-Forwarded-*, header riêng do CDN và load balancer thêm (thời gian xử lý, cache hit hay miss), và distributed tracing bắt đầu từ edge. Server-Timing header cho phép backend báo thời gian từng bước cho trình duyệt.",
      },
    ],
  },
  {
    id: "network-middle-07",
    level: "middle",
    section: "HTTP",
    topics: ["http", "status-codes", "api-design"],
    question: "Ngữ nghĩa HTTP mà backend cần nắm chắc: phương thức nào safe và idempotent, và dùng mã trạng thái đúng ra sao (401 với 403, 400 với 422, 409, 429, 502 với 503 với 504)?",
    answer: "401: chưa xác thực hoặc thông tin xác thực sai. 403: đã biết bạn là ai nhưng không có quyền. 400: request sai cú pháp. 422: cú pháp đúng nhưng vi phạm quy tắc nghiệp vụ hoặc validation. 502: gateway nhận response lỗi từ upstream. 503: dịch vụ tạm thời không phục vụ (quá tải, bảo trì). 504: gateway chờ upstream quá thời gian.",
    explanation: [
      "Mã trạng thái là tín hiệu cho máy: client dựa vào đó để quyết định retry (503, 429 với Retry-After), đăng nhập lại (401) hay báo lỗi cho người dùng (4xx). Monitoring dùng nó để tính tỉ lệ lỗi. Trả 200 kèm body {\"error\": ...} làm hỏng tất cả những cơ chế đó.",
      "5xx nghĩa là lỗi phía server, được tính vào SLO và gây cảnh báo. 4xx là lỗi phía client và thường không tính vào. Vì vậy trả 500 cho input sai làm cảnh báo bị nhiễu, còn trả 400 cho lỗi DB thì che giấu sự cố thật.",
      "Khi điều tra, 502/504 từ load balancer cho biết vấn đề nằm giữa LB và backend: backend chết, đóng kết nối sớm, hoặc xử lý chậm hơn timeout của LB. Một nguyên nhân kinh điển gây 502 lẻ tẻ là keep-alive timeout của backend ngắn hơn của LB, nên LB gửi request vào kết nối mà backend vừa đóng.",
      "Safe: không thay đổi trạng thái server (GET, HEAD, OPTIONS). Idempotent: gọi nhiều lần cho cùng trạng thái cuối như gọi một lần (GET, PUT, DELETE và các phương thức safe). POST không safe, không idempotent. PATCH không được đảm bảo idempotent. Hạ tầng dựa vào hợp đồng này: proxy hay thư viện có thể tự retry GET hay PUT, crawler và prefetch gọi các link GET, nên GET /delete?id=5 sẽ bị bot xóa dữ liệu.",
    ],
    followUps: [
      {
        question: "DELETE lần thứ hai trả 404 thay vì 204 có còn idempotent không?",
        answer: "Có. Idempotent nói về trạng thái cuối của server (tài nguyên không còn tồn tại) chứ không về response giống nhau. Nhưng nên nhất quán để client xử lý dễ.",
      },
      {
        question: "409 Conflict dùng khi nào?",
        answer: "Khi request hợp lệ nhưng xung đột với trạng thái hiện tại: optimistic locking thất bại (version đã đổi), tạo tài nguyên trùng unique, chuyển trạng thái không hợp lệ (hủy đơn đã giao). 412 Precondition Failed dùng khi điều kiện If-Match không khớp.",
      },
      {
        question: "Vì sao không nên trả 200 kèm body chứa lỗi?",
        answer: "Client, proxy, retry logic và monitoring đều dựa vào mã trạng thái. Trả 200 cho lỗi làm tỉ lệ lỗi hiển thị bằng 0, cache có thể lưu response lỗi, và client phải tự phân tích body để biết thành công hay không.",
      },
    ],
  },
  {
    id: "network-middle-08",
    level: "middle",
    section: "HTTP",
    topics: ["http2", "http3", "multiplexing", "quic"],
    question: "HTTP/1.1, HTTP/2 và HTTP/3 khác nhau ở điểm chính nào?",
    answer: "HTTP/1.1 dạng văn bản, mỗi kết nối chỉ xử lý một request tại một thời điểm, nên trình duyệt mở 6 kết nối mỗi host. HTTP/2 nhị phân, ghép nhiều stream trên một kết nối TCP, nén header (HPACK). HTTP/3 chạy trên QUIC (UDP), giải quyết head-of-line blocking ở tầng TCP, bắt tay nhanh hơn, và giữ được kết nối khi đổi mạng.",
    explanation: [
      "HTTP/2 loại bỏ head-of-line blocking ở tầng HTTP, nhưng mọi stream vẫn chung một kết nối TCP, nên mất một gói TCP làm mọi stream phải chờ. Trên mạng di động nhiều mất gói, HTTP/2 có khi tệ hơn HTTP/1.1 với nhiều kết nối. HTTP/3 dùng QUIC với các stream độc lập ở tầng transport, nên mất gói chỉ ảnh hưởng stream liên quan.",
      "QUIC gộp bắt tay transport và TLS 1.3 thành 1 RTT (0-RTT khi kết nối lại), và dùng connection ID thay vì bộ bốn IP/cổng, nên điện thoại chuyển từ Wi-Fi sang 4G không phải kết nối lại.",
      "Với backend: HTTP/2 giữa client và load balancer phổ biến, còn từ LB vào backend thường vẫn là HTTP/1.1, trừ gRPC bắt buộc HTTP/2. Các kỹ thuật tối ưu kiểu HTTP/1.1 như ghép file, domain sharding trở nên thừa hoặc có hại với HTTP/2.",
    ],
    followUps: [
      {
        question: "HPACK nén header thế nào và vì sao quan trọng?",
        answer: "Dùng bảng chỉ mục tĩnh và động để header lặp lại (cookie, user-agent) chỉ cần gửi chỉ số thay vì toàn bộ chuỗi. Với API gửi nhiều request nhỏ cùng header dài, phần header có thể chiếm phần lớn băng thông nếu không nén.",
      },
      {
        question: "HTTP/2 server push còn được dùng không?",
        answer: "Gần như không: Chrome đã bỏ hỗ trợ, vì khó dùng đúng (đẩy tài nguyên trình duyệt đã có trong cache) và lợi ích nhỏ. 103 Early Hints là cách thay thế để gợi ý trình duyệt tải trước tài nguyên.",
      },
      {
        question: "Có cần bật HTTP/2 giữa load balancer và backend không?",
        answer: "Không bắt buộc với REST thông thường, HTTP/1.1 kèm keep-alive trong mạng nội bộ là đủ. Bắt buộc với gRPC. HTTP/2 tới backend giảm số kết nối nhưng làm phân bố tải theo kết nối kém đều hơn.",
      },
    ],
  },
  {
    id: "network-middle-09",
    level: "middle",
    section: "HTTP",
    topics: ["http", "caching", "etag", "cache-control"],
    question: "Cache-Control, ETag và Last-Modified phối hợp thế nào để cache HTTP?",
    answer: "Cache-Control quy định có được cache không, ai được cache (public hoặc private) và trong bao lâu (max-age). Khi bản cache hết hạn, client gửi request có điều kiện (If-None-Match với ETag, hoặc If-Modified-Since). Nếu tài nguyên chưa đổi, server trả 304 Not Modified không có body, tiết kiệm băng thông.",
    explanation: [
      "Các chỉ thị hay dùng: no-store (không lưu ở đâu cả, cho dữ liệu nhạy cảm), no-cache (được lưu nhưng phải kiểm tra lại với server trước mỗi lần dùng), private (chỉ trình duyệt được cache, CDN thì không), max-age và s-maxage (thời hạn cho trình duyệt và cho cache dùng chung), stale-while-revalidate.",
      "ETag là định danh của một phiên bản nội dung (hash hoặc version). Server tính ETag rồi so với If-None-Match. 304 vẫn tốn một round-trip nhưng không truyền body. ETag còn dùng cho optimistic concurrency: PUT kèm If-Match, nếu tài nguyên đã đổi thì trả 412 Precondition Failed.",
      "Sai lầm phổ biến: không đặt header nào và để trình duyệt hay proxy tự đoán (heuristic caching), hoặc cache response có thông tin cá nhân ở CDN. Với API, hãy đặt Cache-Control tường minh cho mọi endpoint, mặc định là no-store hoặc private nếu không chắc.",
    ],
    example: String.raw`GET /api/products/42
-> 200 OK
   Cache-Control: public, max-age=60
   ETag: "v17"

GET /api/products/42
If-None-Match: "v17"
-> 304 Not Modified`,
    followUps: [
      {
        question: "Weak ETag và strong ETag khác nhau thế nào?",
        answer: "Strong ETag (\"abc\") nghĩa là nội dung giống hệt từng byte. Weak ETag (W/\"abc\") nghĩa là tương đương về ngữ nghĩa (có thể khác nén hay khoảng trắng). Weak ETag đủ cho cache, nhưng không dùng được cho request khoảng byte (Range).",
      },
      {
        question: "Cache-Control: no-cache và no-store khác nhau thế nào?",
        answer: "no-cache vẫn được lưu nhưng phải kiểm tra lại với server trước mỗi lần dùng (thường bằng ETag, nhận 304 nếu không đổi). no-store cấm lưu ở bất kỳ đâu, dùng cho dữ liệu nhạy cảm.",
      },
      {
        question: "s-maxage dùng khi nào?",
        answer: "Đặt thời hạn riêng cho cache dùng chung (CDN, proxy), khác với max-age cho trình duyệt. Ví dụ CDN giữ 5 phút trong khi trình duyệt luôn kiểm tra lại, để có thể purge CDN khi cần mà người dùng vẫn nhận nội dung mới.",
      },
    ],
  },
  {
    id: "network-middle-10",
    level: "middle",
    section: "HTTP",
    topics: ["cors", "browser-security"],
    question: "CORS là gì và vì sao lỗi CORS chỉ xuất hiện trên trình duyệt? Các thuộc tính cookie (HttpOnly, Secure, SameSite, Domain) liên quan thế nào tới CORS và CSRF khi API dùng cookie để xác thực?",
    answer: "CORS (Cross-Origin Resource Sharing) là cơ chế để server cho phép trình duyệt đọc response từ một origin khác. Người thực thi chính sách là trình duyệt chứ không phải server, nên curl hay Postman không bị chặn. CORS không phải cơ chế bảo vệ API khỏi client không phải trình duyệt.",
    explanation: [
      "Same-origin policy ngăn JavaScript trên trang a.com đọc response từ api.b.com. Server đồng ý bằng header Access-Control-Allow-Origin. Với request 'không đơn giản' (method PUT hay DELETE, header Authorization, Content-Type application/json), trình duyệt gửi preflight OPTIONS trước để hỏi quyền.",
      "Lỗi thường gặp: dùng Allow-Origin: * cùng Allow-Credentials: true (trình duyệt từ chối tổ hợp này), phản chiếu nguyên giá trị header Origin mà không kiểm tra whitelist (như vậy là cho mọi site đọc dữ liệu kèm cookie của người dùng), quên xử lý OPTIONS ở middleware xác thực khiến preflight bị trả 401.",
      "CORS không ngăn request được gửi đi. Form POST cross-site vẫn tới được server kèm cookie, nên vẫn cần chống CSRF (cookie SameSite, CSRF token). Đặt Access-Control-Max-Age để trình duyệt cache kết quả preflight, giảm một round-trip cho mỗi request.",
      "Khi API dùng cookie, cấu hình cookie quyết định nhiều điều: HttpOnly chặn JavaScript đọc cookie (giảm thiệt hại khi có XSS), Secure chỉ gửi qua HTTPS, SameSite (Lax là mặc định ở trình duyệt hiện đại) chặn cookie trong request cross-site như POST hay fetch, và Domain quyết định subdomain nào nhận cookie. Request cross-origin cần gửi cookie phải có credentials: include ở client, Access-Control-Allow-Credentials: true và Allow-Origin cụ thể (không phải *) ở server, và cookie phải là SameSite=None; Secure.",
    ],
    followUps: [
      {
        question: "Tiền tố __Host- trên tên cookie có tác dụng gì?",
        answer: "Buộc cookie phải có Secure, Path=/ và không có Domain, nên chỉ gửi đúng cho host đã tạo nó, không bị subdomain khác ghi đè hay đọc. Là lựa chọn an toàn nhất cho cookie phiên.",
      },
      {
        question: "Preflight request được cache bao lâu?",
        answer: "Theo header Access-Control-Max-Age (giới hạn bởi trình duyệt, ví dụ Chrome tối đa 2 giờ). Đặt giá trị hợp lý giúp bớt một round-trip OPTIONS cho mỗi request không đơn giản.",
      },
      {
        question: "Phản chiếu header Origin vào Allow-Origin có nguy hiểm gì?",
        answer: "Nếu không kiểm tra whitelist, bất kỳ site nào cũng được phép đọc response kèm cookie của người dùng, tương đương tắt same-origin policy. Chỉ phản chiếu khi Origin nằm trong danh sách cho phép, và thêm Vary: Origin để cache không trả nhầm.",
      },
    ],
  },
  {
    id: "network-middle-23",
    level: "middle",
    section: "HTTP",
    topics: ["compression", "gzip", "brotli", "performance"],
    question: "Nén response HTTP (gzip, brotli) hoạt động thế nào và khi nào không nên nén?",
    answer: "Client khai báo thuật toán hỗ trợ qua Accept-Encoding. Server nén và đánh dấu bằng Content-Encoding. Văn bản như JSON, HTML, JS thường giảm 70–90% kích thước. Không nên nén dữ liệu đã nén sẵn (ảnh, video, zip), response rất nhỏ, và cẩn thận khi nén nội dung có chứa bí mật cùng với dữ liệu do người dùng kiểm soát qua HTTPS.",
    explanation: [
      "Brotli thường nén tốt hơn gzip 15–25% với văn bản. Với file tĩnh, nén trước ở mức cao nhất khi build. Với response động, dùng mức nén vừa phải vì nén mức cao tốn CPU trên mỗi request. Thường làm ở reverse proxy hoặc CDN thay vì trong ứng dụng.",
      "Nén response dưới khoảng 1KB lợi ích không đáng kể mà vẫn tốn CPU. Nén ảnh JPEG hay video gần như không giảm được gì. Thêm header Vary: Accept-Encoding để cache phân biệt bản nén và bản không nén.",
      "Tấn công BREACH: nếu một response vừa chứa bí mật (CSRF token) vừa phản chiếu dữ liệu do kẻ tấn công kiểm soát, kích thước sau nén có thể làm lộ bí mật từng ký tự. Biện pháp: không phản chiếu input vào cùng response có chứa bí mật, hoặc ngẫu nhiên hóa token theo mỗi request.",
    ],
    followUps: [
      {
        question: "Nén ở ứng dụng hay ở reverse proxy tốt hơn?",
        answer: "Thường ở reverse proxy hay CDN: tập trung cấu hình, giải phóng CPU của ứng dụng, và dễ đổi thuật toán. Nén ở ứng dụng hợp khi response được stream hay khi không có proxy phía trước.",
      },
      {
        question: "zstd có dùng được cho HTTP không?",
        answer: "Có, Content-Encoding: zstd đã được chuẩn hóa và được Chrome và Firefox hỗ trợ. Nén nhanh với tỉ lệ tốt, hợp với response động. Brotli vẫn phổ biến hơn cho file tĩnh nén trước.",
      },
      {
        question: "Request body có nén được không?",
        answer: "Có (Content-Encoding trong request), hữu ích cho upload JSON lớn hay batch log. Server phải hỗ trợ giải nén và đặt giới hạn kích thước sau giải nén để chống zip bomb.",
      },
    ],
  },
  {
    id: "network-middle-29",
    level: "middle",
    section: "HTTP",
    topics: ["latency-breakdown", "curl", "debugging"],
    question: "Một request HTTPS tới API mất 900ms. Làm sao đo chính xác thời gian của từng giai đoạn (DNS, TCP, TLS, chờ server, tải nội dung) để biết nên tối ưu ở đâu?",
    answer: "Dùng curl -w với các biến time_namelookup, time_connect, time_appconnect, time_starttransfer, time_total (hay httpstat, tab Network của trình duyệt). Lấy hiệu giữa các mốc: DNS = namelookup, TCP = connect - namelookup, TLS = appconnect - connect, chờ server (gồm thời gian xử lý và mạng) = starttransfer - appconnect, tải nội dung = total - starttransfer. Mỗi giai đoạn lớn chỉ ra một hướng tối ưu khác nhau.",
    explanation: [
      "DNS chậm (hàng trăm mili giây): resolver kém, TTL quá ngắn nên luôn cache miss, hay vấn đề ndots trong Kubernetes. TCP và TLS chậm: RTT cao (server ở xa, nên dùng CDN hay region gần hơn), hay mỗi request mở kết nối mới (cần keep-alive và connection pool), chuỗi chứng chỉ dài, OCSP chậm.",
      "Chờ server (TTFB trừ phần mạng) lớn: vấn đề nằm ở backend, cần tracing phía server để biết thời gian ở đâu (DB, service khác, hàng đợi). Tải nội dung lâu: response quá lớn (thiếu nén, trả dữ liệu thừa, thiếu phân trang) hay băng thông thấp.",
      "Đo nhiều lần và so sánh lần đầu với các lần sau trên cùng kết nối: lần đầu gồm cả DNS, TCP, TLS, lần sau chỉ còn thời gian chờ và tải nếu kết nối được tái sử dụng. Khác biệt lớn chứng minh giá trị của keep-alive.",
    ],
    example: String.raw`curl -o /dev/null -s -w '
dns:      %{time_namelookup}s
connect:  %{time_connect}s
tls:      %{time_appconnect}s
ttfb:     %{time_starttransfer}s
total:    %{time_total}s
size:     %{size_download} bytes
' https://api.example.com/v1/orders?limit=20`,
    followUps: [
      {
        question: "Vì sao đo từ laptop có thể cho kết quả khác hẳn người dùng thật?",
        answer: "Khác vị trí địa lý, mạng (văn phòng so với 4G), cache DNS, và kết nối có sẵn. Dùng synthetic monitoring từ nhiều vị trí và dữ liệu người dùng thật (RUM) để có bức tranh đúng.",
      },
      {
        question: "Server-Timing header giúp gì?",
        answer: "Backend trả về thời gian của từng bước nội bộ (db;dur=53, cache;dur=2), trình duyệt hiển thị trong tab Network. Nối được góc nhìn của client với chi tiết phía server mà không cần công cụ tracing.",
      },
      {
        question: "Nếu TTFB cao nhưng tracing phía server cho thấy xử lý nhanh thì sao?",
        answer: "Thời gian đang mất ở giữa: hàng đợi ở load balancer hay ingress, request chờ thread rảnh trước khi được xử lý (thread pool đầy), proxy buffer request lớn, hay mạng giữa các tầng. Đo ở từng tầng (log thời gian của load balancer) để khoanh vùng.",
      },
    ],
  },
  {
    id: "network-senior-03",
    level: "senior",
    section: "HTTP",
    topics: ["realtime", "websocket", "sse", "long-polling"],
    question: "Polling, long polling, Server-Sent Events và WebSocket khác nhau thế nào? Chọn cách nào cho tính năng realtime?",
    answer: "Polling: client hỏi định kỳ, đơn giản nhưng trễ và lãng phí. Long polling: server giữ request tới khi có dữ liệu. SSE: một luồng HTTP một chiều từ server, tự kết nối lại, hợp với thông báo hay feed. WebSocket: kênh hai chiều toàn thời gian, hợp với chat, game, cộng tác. Chọn cách đơn giản nhất đáp ứng được yêu cầu.",
    explanation: [
      "SSE thường bị đánh giá thấp: chạy trên HTTP thường (đi qua proxy và CDN dễ dàng), có sẵn cơ chế kết nối lại và Last-Event-ID để tiếp tục từ sự kiện cuối, và với HTTP/2 không còn giới hạn 6 kết nối. Nếu client chỉ cần nhận (thông báo, tiến độ job, giá cập nhật) thì SSE kèm POST thường cho việc gửi là đủ.",
      "Thách thức vận hành của kết nối dài hạn: mỗi kết nối chiếm bộ nhớ và file descriptor trên server, load balancer cần idle timeout dài và cân bằng theo kết nối, deploy làm đứt hàng loạt kết nối cùng lúc (client phải reconnect có jitter), và trạng thái 'ai đang kết nối với server nào' phải chia sẻ được (pub/sub qua Redis hay broker) để gửi tin tới đúng người.",
      "Luôn thiết kế cho việc mất kết nối: client có thể lỡ sự kiện trong lúc kết nối lại, nên cần cơ chế đồng bộ lại (lấy lại các sự kiện từ một mốc, hoặc tải lại trạng thái). Kênh realtime chỉ nên là tín hiệu 'có thay đổi', nguồn sự thật vẫn là API thường.",
    ],
    followUps: [
      {
        question: "Last-Event-ID trong SSE dùng để làm gì?",
        answer: "Mỗi event có id, trình duyệt tự gửi Last-Event-ID khi kết nối lại. Server dùng nó để gửi lại các event bị lỡ trong lúc mất kết nối, nên cần lưu event gần đây hay có khả năng truy vấn theo vị trí.",
      },
      {
        question: "Scale WebSocket ra nhiều instance thế nào?",
        answer: "Mỗi instance giữ một phần kết nối. Khi cần gửi tới một người dùng, publish qua Redis pub/sub, NATS hay Kafka để instance đang giữ kết nối của họ nhận và gửi. Ghi lại người dùng nào đang ở instance nào nếu muốn gửi trực tiếp.",
      },
      {
        question: "Long polling còn có chỗ dùng không?",
        answer: "Có, khi môi trường không hỗ trợ kết nối dài hạn (một số proxy doanh nghiệp, serverless có giới hạn thời gian), hay làm phương án dự phòng. Nó đơn giản và đi qua mọi hạ tầng HTTP.",
      },
    ],
  },
  {
    id: "network-senior-04",
    level: "senior",
    section: "HTTP",
    topics: ["reverse-proxy", "x-forwarded-for", "security"],
    question: "Khi service đứng sau reverse proxy hoặc load balancer, lấy IP thật của client và giao thức gốc thế nào cho an toàn?",
    answer: "Proxy thêm header X-Forwarded-For (hoặc Forwarded), X-Forwarded-Proto. Service chỉ được tin các header này nếu request đến từ proxy đáng tin, và phải đọc từ phải sang trái, bỏ qua các IP của proxy đã biết. Nếu không, client chỉ cần tự gửi header là giả mạo được IP.",
    explanation: [
      "X-Forwarded-For là danh sách nối tiếp: client, proxy1, proxy2... Giá trị đầu tiên do client tự khai, không đáng tin. Giá trị đáng tin là giá trị do proxy của bạn thêm vào, tức là các phần tử ở cuối danh sách. Lấy phần tử đầu tiên làm IP thật là lỗi bảo mật phổ biến, khiến rate limit theo IP hay danh sách chặn IP bị vượt qua dễ dàng.",
      "Cấu hình đúng: khai báo danh sách proxy đáng tin (trusted proxies) trong framework hoặc web server, proxy ngoài cùng ghi đè chứ không nối thêm vào header do client gửi, và chặn truy cập trực tiếp vào backend (chỉ cho phép từ load balancer) để header không bị giả mạo bằng cách đi vòng.",
      "X-Forwarded-Proto quan trọng khi TLS kết thúc ở load balancer: ứng dụng thấy request là http, và có thể sinh redirect hoặc link sai, hay đặt cookie thiếu cờ Secure. Proxy protocol là một lựa chọn khác ở tầng L4 để truyền IP gốc khi không có HTTP.",
    ],
    followUps: [
      {
        question: "Header Forwarded (RFC 7239) khác X-Forwarded-For thế nào?",
        answer: "Forwarded là chuẩn chính thức gộp nhiều thông tin (for, proto, host, by) trong một header có cú pháp rõ ràng. X-Forwarded-* phổ biến hơn trong thực tế. Vấn đề tin cậy giống hệt nhau: chỉ tin phần do proxy của bạn thêm vào.",
      },
      {
        question: "Proxy protocol dùng khi nào?",
        answer: "Khi load balancer L4 chuyển tiếp TCP thô (không hiểu HTTP) nhưng backend vẫn cần IP gốc của client. Load balancer thêm một dòng header ở đầu kết nối TCP chứa địa chỉ gốc, và backend phải được cấu hình để đọc nó.",
      },
      {
        question: "Ứng dụng sau load balancer kết thúc TLS sinh link redirect sai thế nào?",
        answer: "Ứng dụng thấy request là http (vì TLS đã kết thúc ở load balancer), nên sinh URL http:// hay đặt cookie thiếu Secure. Cấu hình framework tin X-Forwarded-Proto từ proxy đáng tin để biết giao thức gốc.",
      },
    ],
  },

  // ---------- 3. TLS & DNS ----------
  {
    id: "network-middle-11",
    level: "middle",
    section: "TLS & DNS",
    topics: ["tls", "certificates", "handshake"],
    question: "TLS bảo vệ được những gì? Bắt tay TLS và chuỗi chứng chỉ hoạt động thế nào ở mức cơ bản?",
    answer: "TLS cung cấp mã hóa (người ở giữa không đọc được), toàn vẹn (không sửa được mà không bị phát hiện), và xác thực server (đúng là domain bạn định kết nối). Khi bắt tay, hai bên thỏa thuận thuật toán, trao đổi khóa (ECDHE), server gửi chứng chỉ, client kiểm tra chữ ký theo chuỗi tới một CA gốc mà nó tin cậy và kiểm tra tên domain.",
    explanation: [
      "Chứng chỉ gắn khóa công khai với tên domain, được CA ký. Client kiểm tra: chữ ký hợp lệ theo chuỗi (leaf, intermediate, root), còn hạn, đúng tên miền (SAN), chưa bị thu hồi. Server phải gửi kèm intermediate. Thiếu intermediate là lỗi kinh điển: trình duyệt có thể tự bù được, nhưng client như curl hay ứng dụng Java thì báo lỗi.",
      "Trao đổi khóa ECDHE cho forward secrecy: kể cả khi khóa riêng của server bị lộ sau này, lưu lượng đã ghi lại trước đó vẫn không giải mã được. TLS 1.3 bỏ các thuật toán yếu và chỉ cần 1 RTT.",
      "TLS không bảo vệ: dữ liệu sau khi đã giải mã ở server, lỗ hổng ứng dụng, metadata như IP đích và (trước ECH) tên domain trong SNI. Vận hành: tự động gia hạn chứng chỉ (ACME, Let's Encrypt) và cảnh báo trước ngày hết hạn. Chứng chỉ hết hạn là một trong những nguyên nhân sự cố phổ biến nhất.",
    ],
    example: String.raw`# Xem chuỗi chứng chỉ server trả về
openssl s_client -connect api.example.com:443 -servername api.example.com -showcerts </dev/null
# Ngày hết hạn
echo | openssl s_client -connect api.example.com:443 2>/dev/null | openssl x509 -noout -enddate`,
    followUps: [
      {
        question: "OCSP stapling là gì?",
        answer: "Server tự lấy và đính kèm phản hồi OCSP (chứng chỉ chưa bị thu hồi) đã được CA ký vào bắt tay TLS, nên client không phải tự liên hệ CA. Nhanh hơn và bảo vệ quyền riêng tư của client. Nhiều trình duyệt hiện dùng CRLite hay danh sách thu hồi riêng.",
      },
      {
        question: "SNI là gì và vì sao quan trọng?",
        answer: "Server Name Indication: client gửi tên miền muốn kết nối trong bắt tay TLS, để server có nhiều tên miền trên cùng IP chọn đúng chứng chỉ. Thiếu SNI (client cũ, cấu hình sai) thì nhận chứng chỉ mặc định và lỗi tên không khớp.",
      },
      {
        question: "Chứng chỉ wildcard có rủi ro gì?",
        answer: "Một khóa riêng dùng cho mọi subdomain, nên lộ ở một server là ảnh hưởng tất cả. Chỉ khớp một cấp (*.example.com không khớp a.b.example.com). Với ACME tự động, chứng chỉ riêng cho từng tên dễ quản lý và an toàn hơn.",
      },
    ],
  },
  {
    id: "network-middle-12",
    level: "middle",
    section: "TLS & DNS",
    topics: ["dns", "ttl", "resolution"],
    question: "DNS phân giải tên miền thế nào? TTL ảnh hưởng gì khi chuyển server hoặc failover?",
    answer: "Client hỏi recursive resolver. Resolver hỏi lần lượt root server, server của TLD (.com), rồi authoritative server của domain, và cache kết quả theo TTL. Trong thời gian TTL, client vẫn dùng IP cũ, nên đổi bản ghi DNS không có hiệu lực ngay lập tức.",
    explanation: [
      "Khi chuyển server hoặc failover bằng DNS: hạ TTL xuống thấp (60 giây) từ trước, tối thiểu bằng TTL cũ, rồi mới đổi bản ghi. Giữ server cũ hoạt động thêm một thời gian vì một số resolver và client không tôn trọng TTL. Đặc biệt JVM cũ có thể cache DNS mãi mãi khi bật security manager (networkaddress.cache.ttl).",
      "Cache âm (negative caching): kết quả 'không tồn tại' (NXDOMAIN) cũng được cache, theo giá trị trong bản ghi SOA. Truy vấn tên miền trước khi tạo bản ghi có thể khiến nó 'không tồn tại' thêm vài phút sau khi đã tạo.",
      "Trong Kubernetes, DNS là nguồn độ trễ và lỗi ẩn: ndots:5 khiến tên ngắn bị thử qua nhiều search domain trước khi tới đúng tên, tạo nhiều truy vấn thừa. Dùng tên đầy đủ có dấu chấm cuối, hoặc cache DNS tại node (NodeLocal DNSCache) cho service gọi ra ngoài nhiều.",
    ],
    example: String.raw`dig +trace api.example.com      # đi qua từng cấp
dig api.example.com +noall +answer # xem TTL còn lại trong cache resolver`,
    followUps: [
      {
        question: "Kubernetes ndots:5 làm tăng truy vấn DNS thế nào?",
        answer: "Tên có ít hơn 5 dấu chấm được thử lần lượt với mọi search domain trước (api.example.com.ns.svc.cluster.local, ...), mỗi lần là một hay hai truy vấn (A và AAAA) thất bại trước khi tới tên đúng. Dùng tên đầy đủ có dấu chấm cuối hay giảm ndots cho pod gọi ra ngoài nhiều.",
      },
      {
        question: "Bản ghi CNAME ở apex domain có được không?",
        answer: "Theo chuẩn DNS thì không, vì apex phải có bản ghi SOA và NS, không thể cùng tồn tại với CNAME. Nhà cung cấp DNS có giải pháp riêng (ALIAS, ANAME, CNAME flattening) để trỏ apex tới tên miền của load balancer.",
      },
      {
        question: "Vì sao JVM có thể cache DNS mãi mãi?",
        answer: "Khi bật security manager, networkaddress.cache.ttl mặc định là vô hạn. Trong cấu hình thường, TTL mặc định là 30 giây. Ứng dụng Java gọi dịch vụ có IP thay đổi nên đặt TTL tường minh.",
      },
    ],
  },
  {
    id: "network-middle-24",
    level: "middle",
    section: "TLS & DNS",
    topics: ["hashing", "encryption", "encoding", "password-storage"],
    question: "Phân biệt encoding, hashing và encryption (đối xứng và bất đối xứng). Mật khẩu người dùng nên được lưu thế nào, và vì sao TLS dùng cả mã hóa bất đối xứng lẫn đối xứng?",
    answer: "Encoding (Base64, URL encoding) chỉ đổi cách biểu diễn, ai cũng đảo ngược được, không phải bảo mật. Encryption đảo ngược được nếu có khóa. Hashing là một chiều. Mật khẩu phải được hash bằng hàm chậm có salt chuyên dụng (Argon2id, bcrypt, scrypt), không dùng MD5 hay SHA-256 thuần, và không bao giờ mã hóa đảo ngược được.",
    explanation: [
      "Hash nhanh như SHA-256 được thiết kế để tính nhanh, nên GPU thử được hàng tỉ mật khẩu mỗi giây khi DB bị lộ. Argon2id và bcrypt chủ ý chậm và tốn bộ nhớ, có tham số điều chỉnh được để theo kịp phần cứng. Salt ngẫu nhiên riêng cho mỗi người dùng ngăn rainbow table và khiến hai người cùng mật khẩu có hash khác nhau.",
      "Lỗi thường gặp: 'mã hóa' mật khẩu bằng Base64, dùng một salt chung cho mọi người, tự chế cách hash, hoặc so sánh hash bằng phép so sánh chuỗi thông thường (lộ thông tin qua thời gian so sánh, cần so sánh thời gian hằng). Dùng thư viện chuẩn của ngôn ngữ.",
      "Phân biệt thêm: HMAC (hash có khóa) dùng để xác thực tính toàn vẹn của message như webhook signature. Mã hóa đối xứng (AES-GCM) cho dữ liệu cần đọc lại, như token bên thứ ba lưu trong DB. Khóa mã hóa phải nằm trong KMS hoặc secret manager, không nằm cạnh dữ liệu.",
      "Mã hóa đối xứng (AES-GCM, ChaCha20-Poly1305) dùng một khóa chung để mã hóa và giải mã, rất nhanh nhưng phải chia sẻ khóa an toàn. Bất đối xứng (RSA, ECDSA, ECDH) dùng cặp khóa công khai và bí mật, giải quyết trao đổi khóa và chữ ký số nhưng chậm hơn nhiều. TLS dùng bất đối xứng để xác thực server và thỏa thuận khóa, rồi dùng khóa đối xứng đó để mã hóa dữ liệu.",
    ],
    followUps: [
      {
        question: "JWT ký bằng HS256 và RS256 khác nhau về mặt bảo mật thế nào?",
        answer: "HS256 dùng một bí mật chung để vừa ký vừa xác minh, nên mọi bên xác minh đều có thể tạo token giả. RS256 hay ES256 dùng khóa riêng để ký (chỉ auth server giữ) và khóa công khai để xác minh, phân phối được rộng rãi qua JWKS.",
      },
      {
        question: "HMAC khác hash thường thế nào?",
        answer: "HMAC là hash có khóa, dùng để xác thực tính toàn vẹn và nguồn gốc của message (chữ ký webhook). Hash thường không có khóa, ai cũng tính được. Ghép khóa với message rồi băm bằng SHA-256 thì dễ bị tấn công length extension, nên dùng HMAC.",
      },
      {
        question: "Vì sao không tự viết thuật toán mã hóa hay tự ghép các thành phần mật mã?",
        answer: "Rất dễ mắc lỗi tinh vi (dùng lại nonce, chế độ không xác thực, so sánh không thời gian hằng) mà test thông thường không phát hiện. Dùng thư viện mức cao như libsodium, Tink, hay dịch vụ KMS.",
      },
    ],
  },
  {
    id: "network-senior-05",
    level: "senior",
    section: "TLS & DNS",
    topics: ["mtls", "service-to-service", "authentication"],
    question: "mTLS khác TLS thường thế nào? Khi nào nên dùng mTLS giữa các service, và có những khó khăn vận hành gì?",
    answer: "Với mTLS, cả client cũng phải trình chứng chỉ để server xác thực, nên hai bên đều biết chắc mình đang nói chuyện với ai. Nó hợp cho xác thực service-to-service trong mô hình zero trust. Khó khăn: cấp phát, xoay vòng và thu hồi chứng chỉ cho hàng trăm workload, và debug lỗi bắt tay.",
    explanation: [
      "So với API key hay token dùng chung, mTLS gắn danh tính với workload: chứng chỉ có thời hạn ngắn, khóa riêng không rời khỏi pod, không có bí mật dài hạn để lộ. Danh tính trong chứng chỉ (như SPIFFE ID spiffe://prod/ns/payments/sa/api) dùng được cho phân quyền: service nào được gọi endpoint nào.",
      "Tự vận hành rất khó, nên thường dùng service mesh (Istio, Linkerd) hoặc SPIRE: sidecar hay agent tự cấp chứng chỉ ngắn hạn và xoay vòng vài giờ một lần, mà ứng dụng không phải sửa code.",
      "Lỗi hay gặp: đồng hồ lệch khiến chứng chỉ 'chưa có hiệu lực', CA được xoay vòng mà không có giai đoạn tin cả CA cũ lẫn mới, health check từ ngoài mesh bị chặn vì không có chứng chỉ client. Cần metric về lỗi bắt tay và ngày hết hạn của chứng chỉ.",
    ],
    followUps: [
      {
        question: "SPIFFE ID là gì?",
        answer: "Một định danh chuẩn cho workload dạng URI (spiffe://trust-domain/ns/payments/sa/api), được nhúng vào chứng chỉ X.509 (SVID). Cho phép viết chính sách 'service A được gọi service B' độc lập với IP hay hạ tầng.",
      },
      {
        question: "Xoay vòng CA mà không gián đoạn thế nào?",
        answer: "Giai đoạn chuyển tiếp mọi bên tin cả CA cũ lẫn CA mới, phát chứng chỉ mới bằng CA mới, chờ mọi chứng chỉ cũ hết hạn hay được thay, rồi mới bỏ CA cũ khỏi danh sách tin cậy. Bỏ qua giai đoạn tin cả hai là gây sự cố diện rộng.",
      },
      {
        question: "mTLS ở tầng service mesh có thay thế được xác thực người dùng không?",
        answer: "Không. mTLS chỉ xác định service nào đang gọi. Người dùng cuối vẫn cần token hay phiên để phân quyền theo tài nguyên. Hai lớp bổ sung cho nhau.",
      },
    ],
  },

  // ---------- 4. Process, thread & bộ nhớ ----------
  {
    id: "network-middle-13",
    level: "middle",
    section: "Process, thread & bộ nhớ",
    topics: ["process", "thread", "os"],
    question: "Process và thread khác nhau thế nào? Context switch là gì, và vì sao quá nhiều thread làm hệ thống chậm đi thay vì nhanh hơn?",
    answer: "Process có không gian địa chỉ bộ nhớ riêng và tài nguyên riêng (file descriptor, ...), được OS cô lập với nhau. Thread là luồng thực thi bên trong một process, dùng chung bộ nhớ và tài nguyên với các thread khác cùng process, chỉ có stack và thanh ghi riêng. Tạo và chuyển đổi thread rẻ hơn process, nhưng chia sẻ bộ nhớ thì phải đồng bộ hóa.",
    explanation: [
      "Process cô lập lỗi tốt: một process crash không làm hỏng bộ nhớ process khác. Giao tiếp giữa các process cần cơ chế IPC (pipe, socket, shared memory) và tốn kém hơn. Thread giao tiếp trực tiếp qua bộ nhớ chung, nhanh nhưng dễ race condition. Một thread làm hỏng bộ nhớ hay crash thì cả process chết.",
      "Mô hình phổ biến trong backend: Nginx và PostgreSQL dùng nhiều process (PostgreSQL một process cho mỗi kết nối, nên kết nối đắt). Java dùng nhiều thread trong một process. Node.js một thread chính với event loop. Go có goroutine do runtime lập lịch trên một số ít thread.",
      "Trên Linux, thread và process đều là task do kernel lập lịch (tạo bằng clone với các cờ chia sẻ khác nhau). Đó là lý do top -H hay ps -L hiện từng thread như các task riêng, và giới hạn số thread chịu ảnh hưởng của pids.max trong cgroup.",
      "Context switch là khi CPU dừng một thread để chạy thread khác: lưu và nạp thanh ghi, có thể đổi không gian địa chỉ, và làm nguội cache L1, L2 và TLB. Chi phí trực tiếp chỉ vài micro giây, nhưng chi phí gián tiếp do cache nguội thường lớn hơn. Hàng nghìn thread chủ yếu chờ I/O thì không sao, vấn đề là khi số thread muốn chạy CPU vượt xa số core: CPU tốn thời gian chuyển qua lại và tranh chấp khóa tăng.",
    ],
    followUps: [
      {
        question: "Đo context switch trên Linux thế nào?",
        answer: "vmstat 1 (cột cs là tổng số mỗi giây, cột r là số task chờ CPU), pidstat -w theo từng process (cswch/s là tự nguyện khi chờ I/O hay khóa, nvcswch/s là không tự nguyện khi bị cướp CPU). Nhiều switch không tự nguyện cho thấy thiếu CPU.",
      },
      {
        question: "fork() và copy-on-write hoạt động thế nào?",
        answer: "Process con ban đầu dùng chung các trang bộ nhớ với cha, được đánh dấu chỉ đọc. Khi một bên ghi vào trang nào, kernel mới sao chép trang đó. Nhờ vậy fork nhanh, nhưng process ghi nhiều sau fork (như Redis lúc lưu RDB) có thể làm bộ nhớ tăng gần gấp đôi.",
      },
      {
        question: "Vì sao PostgreSQL mỗi kết nối là một process lại khiến kết nối đắt?",
        answer: "Mỗi kết nối tốn chi phí fork, bộ nhớ riêng (vài MB), và tham gia lập lịch của kernel. Hàng nghìn kết nối gây áp lực bộ nhớ và context switch, nên cần connection pooler (PgBouncer) giữ số kết nối thật nhỏ.",
      },
    ],
  },
  {
    id: "network-middle-15",
    level: "middle",
    section: "Process, thread & bộ nhớ",
    topics: ["virtual-memory", "page-cache", "swap"],
    question: "Virtual memory là gì? Page cache của Linux ảnh hưởng thế nào tới cách đọc chỉ số bộ nhớ?",
    answer: "Mỗi process thấy một không gian địa chỉ ảo riêng, được ánh xạ tới RAM vật lý theo từng trang (thường 4KB) qua page table. Linux dùng RAM trống làm page cache cho dữ liệu file, nên 'free' thấp là bình thường. Chỉ số cần nhìn là 'available' chứ không phải 'free'.",
    explanation: [
      "Virtual memory cho phép cô lập giữa các process, cấp phát lười (chỉ cấp RAM thật khi trang được ghi lần đầu), chia sẻ trang giữa các process (thư viện dùng chung, copy-on-write sau fork), và ánh xạ file vào bộ nhớ (mmap).",
      "Page cache: đọc file lần đầu thì từ đĩa, lần sau thì từ RAM. Ghi file vào page cache trước rồi được flush xuống đĩa sau (fsync ép ghi ngay). Kernel tự thu hồi page cache khi ứng dụng cần, nên 'used' cao do cache không phải vấn đề. PostgreSQL và Kafka dựa rất nhiều vào page cache.",
      "Các chỉ số của một process: VSZ (không gian ảo, thường rất lớn và ít ý nghĩa), RSS (trang đang nằm trong RAM, gồm cả phần dùng chung). Trong container, cgroup tính cả page cache vào mức dùng bộ nhớ, nhưng phần này thu hồi được. Hãy nhìn working set, như Kubernetes làm khi quyết định eviction.",
    ],
    example: String.raw`free -h            # nhìn cột "available"
cat /proc/<pid>/status | grep -E 'VmRSS|VmSwap'
vmstat 1           # si/so > 0 liên tục => đang swap`,
    followUps: [
      {
        question: "Page fault minor và major khác nhau thế nào?",
        answer: "Minor: trang đã có trong RAM (page cache, trang dùng chung) chỉ cần ánh xạ vào bảng trang, nhanh. Major: phải đọc từ đĩa (swap hay file), chậm hơn hàng nghìn lần. Major fault nhiều trên server là dấu hiệu thiếu bộ nhớ.",
      },
      {
        question: "Transparent Huge Pages có hại cho database không?",
        answer: "Nhiều database (Redis, MongoDB, một số cấu hình PostgreSQL) khuyến nghị tắt THP vì việc gom trang chạy nền và copy-on-write trên trang 2MB gây độ trễ khó đoán và tốn bộ nhớ. Huge pages cấu hình tường minh (không transparent) thì có lợi cho shared buffer lớn.",
      },
      {
        question: "mmap file có lợi gì so với read()?",
        answer: "Ánh xạ file vào không gian địa chỉ, truy cập như bộ nhớ, tránh sao chép từ page cache sang buffer của ứng dụng, và kernel lo việc nạp trang. Đổi lại, lỗi I/O biểu hiện thành tín hiệu SIGBUS, khó kiểm soát việc đọc trước, và hiệu năng khó dự đoán với file lớn hơn RAM.",
      },
    ],
  },
  {
    id: "network-middle-26",
    level: "middle",
    section: "Process, thread & bộ nhớ",
    topics: ["mutex", "semaphore", "race-condition"],
    question: "Race condition là gì? Mutex và semaphore khác nhau thế nào?",
    answer: "Race condition xảy ra khi kết quả phụ thuộc vào thứ tự xen kẽ của các thread truy cập cùng dữ liệu, mà ít nhất một bên ghi. Mutex cho phép đúng một thread vào vùng găng tại một thời điểm, và thread nào khóa thì thread đó mở. Semaphore có bộ đếm N, cho phép tối đa N bên cùng truy cập, thường dùng để giới hạn đồng thời vào một tài nguyên có hạn.",
    explanation: [
      "Ví dụ kinh điển: hai thread cùng thực hiện balance = balance + 100. Mỗi bên đọc 500, cộng, ghi 600, nên mất một lần cộng. Lỗi chỉ xuất hiện ở một tỉ lệ nhỏ, phụ thuộc thời điểm, nên test thường không bắt được và nó lộ ra dưới tải production.",
      "Semaphore dùng cho: giới hạn 10 lời gọi đồng thời tới một API bên ngoài, connection pool (N kết nối), bounded buffer giữa producer và consumer. Semaphore nhị phân giống mutex nhưng không có khái niệm 'chủ sở hữu', nên thread khác có thể nhả.",
      "Race condition còn tồn tại ở mức hệ thống phân tán, nơi mutex trong process không giúp được: hai instance cùng xử lý một đơn hàng, hai request cùng đăng ký một email. Ở đó cần ràng buộc trong DB, cập nhật nguyên tử, khóa phân tán có fencing token, hoặc thiết kế idempotent.",
    ],
    followUps: [
      {
        question: "Mutex có tính 'chủ sở hữu' còn semaphore thì không, điều đó quan trọng thế nào?",
        answer: "Mutex chỉ được mở bởi thread đã khóa, nhờ vậy hỗ trợ được reentrant và phát hiện lỗi. Semaphore có thể được nhả bởi bất kỳ thread nào, phù hợp cho báo hiệu giữa producer và consumer, nhưng dễ dùng sai làm lệch bộ đếm.",
      },
      {
        question: "Spinlock dùng khi nào?",
        answer: "Khi vùng găng cực ngắn và chờ ngắn hơn chi phí đưa thread vào trạng thái ngủ rồi đánh thức. Thường dùng trong kernel hay cấu trúc dữ liệu cấp thấp. Trong ứng dụng thường, mutex của runtime đã tự quay vòng một chút trước khi ngủ.",
      },
      {
        question: "Priority inversion là gì?",
        answer: "Thread ưu tiên cao chờ khóa do thread ưu tiên thấp giữ, trong khi thread ưu tiên trung bình chiếm CPU nên thread ưu tiên thấp không chạy được để nhả khóa. Giải pháp là priority inheritance (tạm nâng ưu tiên của thread đang giữ khóa).",
      },
    ],
  },
  {
    id: "network-senior-06",
    level: "senior",
    section: "Process, thread & bộ nhớ",
    topics: ["oom-killer", "cgroups", "memory-limits"],
    question: "OOM killer của Linux hoạt động thế nào, và memory limit trong container khác gì với memory của máy?",
    answer: "Khi không còn đủ bộ nhớ, kernel chọn một process theo điểm oom_score (chủ yếu dựa trên lượng bộ nhớ dùng) để giết. Trong container, cgroup đặt giới hạn riêng: vượt memory.max thì OOM killer chạy trong phạm vi cgroup đó, dù máy còn nhiều RAM trống. Kubernetes báo OOMKilled với exit code 137.",
    explanation: [
      "Linux cho phép overcommit: malloc thành công không có nghĩa là có đủ RAM, vì RAM chỉ thực sự được cấp khi trang được ghi. Vì vậy thiếu bộ nhớ thường không biểu hiện bằng lỗi cấp phát mà bằng việc process bị kill đột ngột, không có log nào của ứng dụng.",
      "Phân biệt trong Kubernetes: container vượt limit của chính nó thì bị OOMKilled và restart. Node thiếu bộ nhớ tổng thì kubelet evict pod theo QoS class: BestEffort trước, rồi Burstable vượt request, Guaranteed cuối cùng. Đặt request bằng limit cho bộ nhớ của service quan trọng để có QoS Guaranteed.",
      "Điều tra: dmesg hay journalctl -k tìm dòng 'Out of memory: Killed process', kubectl describe pod xem Last State, và metric bộ nhớ trước lúc chết. Ứng dụng có runtime quản lý bộ nhớ (JVM, Go, Node) cần được cấu hình biết giới hạn container (MaxRAMPercentage, GOMEMLIMIT, --max-old-space-size) để tự thu gom trước khi chạm limit.",
    ],
    followUps: [
      {
        question: "oom_score_adj dùng để làm gì?",
        answer: "Điều chỉnh mức độ ưu tiên bị OOM killer chọn của một process (từ -1000 tới 1000). Kubernetes tự đặt theo QoS class: Guaranteed có giá trị thấp nhất, BestEffort cao nhất.",
      },
      {
        question: "Memory pressure (PSI) là gì?",
        answer: "Pressure Stall Information trong /proc/pressure/memory cho biết phần trăm thời gian các task bị chặn vì chờ bộ nhớ. Là tín hiệu sớm hơn OOM: hệ thống đang tốn thời gian thu hồi trang trước khi thực sự hết bộ nhớ.",
      },
      {
        question: "Vì sao ứng dụng có thể bị OOMKilled dù heap của runtime còn trống?",
        answer: "Container limit tính toàn bộ bộ nhớ của process: heap, stack, bộ nhớ native, buffer mạng, và cả page cache bẩn do process tạo ra. Runtime chỉ biết về heap, nên phần ngoài heap tăng có thể vượt limit.",
      },
    ],
  },
  {
    id: "network-senior-07",
    level: "senior",
    section: "Process, thread & bộ nhớ",
    topics: ["cpu-limits", "cfs-throttling", "kubernetes"],
    question: "Vì sao service trong container có latency p99 cao dù CPU trung bình chỉ 30%? CPU throttling là gì?",
    answer: "CPU limit trong cgroup được thực thi bằng CFS quota theo chu kỳ 100ms. Ví dụ limit 1 CPU nghĩa là 100ms CPU mỗi 100ms. Nếu ứng dụng có nhiều thread và dùng hết quota trong 20ms đầu chu kỳ, mọi thread bị dừng 80ms còn lại. Trung bình thấp nhưng từng request bị khựng, làm p99 tăng.",
    explanation: [
      "Ứng dụng nhiều thread (JVM với GC song song, Go với GOMAXPROCS bằng số core của máy) đặc biệt dễ bị: 16 thread chạy song song đốt quota 1 CPU chỉ trong khoảng 6ms. Metric container_cpu_cfs_throttled_periods_total cho thấy tỉ lệ chu kỳ bị throttle. Đây là chỉ số cần kiểm tra khi latency cao không giải thích được.",
      "Biện pháp: để runtime biết số CPU thật được phép dùng (GOMAXPROCS theo limit, Go 1.25 trở lên tự làm, JVM ActiveProcessorCount), tăng limit hoặc bỏ CPU limit và chỉ đặt request (nhiều tổ chức chọn cách này cho service nhạy cảm latency), hoặc dùng CPU manager với core độc quyền cho workload đặc biệt.",
      "Cần phân biệt request (dùng để lập lịch và chia tỉ lệ CPU khi tranh chấp) với limit (trần cứng bị throttle). Bỏ limit không có nghĩa là một pod chiếm hết máy, vì khi tranh chấp CPU vẫn được chia theo tỉ lệ request.",
    ],
    followUps: [
      {
        question: "Có nên bỏ hẳn CPU limit không?",
        answer: "Nhiều tổ chức làm vậy cho service nhạy latency: chỉ đặt request để đảm bảo phần chia khi tranh chấp, và cho phép dùng CPU dư khi có. Rủi ro là một pod dùng quá nhiều CPU dư làm ảnh hưởng pod khác lúc bùng nổ, và lập kế hoạch dung lượng khó hơn.",
      },
      {
        question: "cpu.cfs_period_us có thể điều chỉnh để giảm throttling không?",
        answer: "Có thể giảm chu kỳ (ví dụ 10ms) để quota được nạp lại thường xuyên hơn, giảm thời gian bị chặn liên tục, nhưng tăng overhead lập lịch. Trong Kubernetes thường không đổi được dễ dàng, nên cách phổ biến hơn là đặt số thread phù hợp với limit.",
      },
      {
        question: "Đo CPU throttling của một container thế nào?",
        answer: "Đọc cpu.stat trong cgroup (nr_throttled, throttled_time) hay metric container_cpu_cfs_throttled_periods_total chia cho container_cpu_cfs_periods_total. Tỉ lệ vài phần trăm trở lên kèm latency p99 cao là đáng điều tra.",
      },
    ],
  },

  // ---------- 5. I/O & concurrency ----------
  {
    id: "network-middle-16",
    level: "middle",
    section: "I/O & concurrency",
    topics: ["file-descriptor", "ulimit", "sockets"],
    question: "File descriptor là gì? Lỗi 'too many open files' xảy ra khi nào và xử lý ra sao?",
    answer: "File descriptor là số nguyên mà process dùng để tham chiếu tới file, socket, pipe đang mở. Mỗi process có giới hạn (ulimit -n, mặc định thường là 1.024). Server nhiều kết nối hoặc code rò rỉ (không đóng file, socket, response body) sẽ chạm giới hạn và mọi thao tác mở mới đều thất bại.",
    explanation: [
      "Mọi kết nối mạng đều chiếm một fd. Server 10.000 kết nối đồng thời cần giới hạn lớn hơn 10.000. Tăng giới hạn qua LimitNOFILE trong systemd, cấu hình của container runtime, hoặc /etc/security/limits.conf. Giới hạn của container thường kế thừa từ runtime và có thể khác với host.",
      "Nhưng tăng giới hạn chỉ chữa triệu chứng nếu nguyên nhân là rò rỉ. Kiểm tra số fd theo thời gian: nếu tăng mãi theo số request là rò rỉ. Xem chi tiết bằng ls -l /proc/<pid>/fd hoặc lsof -p <pid> để biết loại fd nào đang tích tụ (socket tới đâu, file nào).",
      "Nguồn rò rỉ phổ biến: không đóng HTTP response body (Go), stream hay connection không nằm trong try-with-resources (Java), file mở trong vòng lặp với defer. Xuất metric process_open_fds so với process_max_fds để cảnh báo trước khi chạm giới hạn.",
    ],
    example: String.raw`ulimit -n                          # giới hạn hiện tại của shell
ls /proc/<pid>/fd | wc -l          # số fd đang mở
lsof -p <pid> | awk '{print $5}' | sort | uniq -c | sort -rn  # theo loại`,
    followUps: [
      {
        question: "Giới hạn file descriptor trong container lấy từ đâu?",
        answer: "Từ cấu hình của container runtime (Docker --ulimit, containerd), kế thừa từ dịch vụ systemd chạy runtime, chứ không phải từ /etc/security/limits.conf của host. Kiểm tra bằng cat /proc/<pid>/limits của chính process trong container.",
      },
      {
        question: "Hết file descriptor biểu hiện thế nào ở ứng dụng?",
        answer: "Lỗi 'too many open files' (EMFILE) khi accept kết nối mới, mở file, hay tạo socket ra ngoài. Server ngừng nhận kết nối mới trong khi kết nối cũ vẫn hoạt động, và log thường bị chính lỗi này làm ngập.",
      },
      {
        question: "Ngoài fd của process, còn giới hạn nào ở mức hệ thống?",
        answer: "fs.file-max (tổng số file mở toàn hệ thống), giới hạn số kết nối được theo dõi bởi conntrack, và dải cổng tạm cho kết nối ra ngoài. Server nhiều kết nối cần kiểm tra cả ba.",
      },
    ],
  },
  {
    id: "network-middle-17",
    level: "middle",
    section: "I/O & concurrency",
    topics: ["blocking-io", "non-blocking-io", "epoll", "event-loop"],
    question: "Blocking I/O, non-blocking I/O và I/O multiplexing (epoll, kqueue) khác nhau thế nào? Phân biệt concurrency với parallelism, và giải thích vì sao event loop của Node.js hay Nginx phục vụ được hàng chục nghìn kết nối trên ít thread.",
    answer: "Blocking I/O: thread gọi read và bị dừng tới khi có dữ liệu, nên mỗi kết nối cần một thread. Non-blocking: read trả về ngay nếu chưa có dữ liệu. I/O multiplexing (select, poll, epoll trên Linux, kqueue trên BSD/macOS): một thread đăng ký hàng nghìn socket và được kernel báo socket nào đã sẵn sàng. Event loop của Node.js và Nginx dựa trên epoll hoặc kqueue.",
    explanation: [
      "Mô hình thread-per-connection đơn giản nhưng tốn bộ nhớ (stack mỗi thread) và context switch khi có hàng chục nghìn kết nối (bài toán C10K). epoll có độ phức tạp tỉ lệ với số socket hoạt động chứ không phải tổng số socket đang theo dõi, nên một thread phục vụ được rất nhiều kết nối nhàn rỗi.",
      "Cái giá của event loop: mọi đoạn code phải không chặn. Một phép tính CPU nặng (parse JSON lớn, bcrypt, regex xấu) hay một lời gọi đồng bộ chặn cả event loop, và mọi request khác cùng chờ. Phải đẩy tác vụ nặng sang worker thread hay process khác.",
      "Go và Java virtual thread kết hợp hai thế giới: code viết kiểu blocking dễ đọc, còn runtime bên dưới dùng epoll hoặc kqueue và cất goroutine hay virtual thread đi khi chờ. File I/O trên đĩa trước đây không thực sự non-blocking trên Linux. io_uring là giao diện mới cho I/O bất đồng bộ thật sự cho cả file lẫn mạng.",
      "Concurrency là cấu trúc chương trình để xử lý nhiều việc chồng lấn về thời gian (có thể xen kẽ trên một core), giúp tận dụng thời gian chờ I/O. Parallelism là thực sự chạy nhiều việc cùng lúc trên nhiều core, giúp tăng tốc tính toán. Node.js là concurrency không có parallelism cho code JavaScript: một thread phục vụ nhiều request nhờ xen kẽ trong lúc chờ I/O. Tăng tốc nhờ parallelism bị giới hạn bởi phần phải chạy tuần tự (định luật Amdahl).",
    ],
    followUps: [
      {
        question: "epoll edge-triggered và level-triggered khác nhau thế nào?",
        answer: "Level-triggered báo socket sẵn sàng chừng nào còn dữ liệu chưa đọc, dễ dùng. Edge-triggered chỉ báo khi trạng thái thay đổi, nên ứng dụng phải đọc hết dữ liệu cho tới khi nhận EAGAIN, nếu không sẽ không được báo lại. Edge-triggered giảm số lần đánh thức nhưng dễ dùng sai.",
      },
      {
        question: "io_uring khác epoll thế nào?",
        answer: "epoll chỉ báo socket sẵn sàng, ứng dụng vẫn phải gọi read hay write (thêm syscall). io_uring dùng hàng đợi chia sẻ giữa ứng dụng và kernel để gửi yêu cầu I/O và nhận kết quả, giảm số syscall, và hỗ trợ I/O bất đồng bộ thật cho cả file lẫn mạng.",
      },
      {
        question: "Định luật Amdahl nói gì về việc thêm core?",
        answer: "Nếu một phần p của công việc song song hóa được, tốc độ tối đa với vô hạn core là 1 / (1 - p). 95% song song được thì nhanh nhất chỉ gấp 20 lần, dù có bao nhiêu core đi nữa. Phần tuần tự và chi phí phối hợp quyết định giới hạn.",
      },
    ],
  },
  {
    id: "network-middle-18",
    level: "middle",
    section: "I/O & concurrency",
    topics: ["deadlock", "concurrency", "locking"],
    question: "Bốn điều kiện cần để xảy ra deadlock là gì? Phòng tránh deadlock trong code thế nào?",
    answer: "Bốn điều kiện Coffman: loại trừ lẫn nhau (tài nguyên không chia sẻ được), giữ và chờ (đang giữ tài nguyên này trong khi chờ tài nguyên khác), không cướp được (không thể lấy tài nguyên từ bên đang giữ), và chờ vòng (A chờ B, B chờ A). Phá một trong bốn điều kiện là đủ phòng deadlock. Cách thực tế nhất là khóa theo thứ tự cố định để không có chờ vòng.",
    explanation: [
      "Khóa theo thứ tự toàn cục: mọi code lấy nhiều lock luôn lấy theo cùng một thứ tự (theo id tăng dần, theo thứ bậc tài nguyên). Phá điều kiện 'giữ và chờ': lấy mọi lock cần thiết cùng lúc, hoặc không gọi ra ngoài (callback, I/O) khi đang giữ lock. Phá 'không cướp được': dùng tryLock có timeout, thất bại thì nhả mọi lock và thử lại sau.",
      "Deadlock không chỉ có ở mutex: hai service gọi đồng bộ lẫn nhau với thread pool đầy, transaction DB khóa hàng theo thứ tự khác nhau, connection pool cạn khi một request cần hai connection cùng lúc, hay goroutine chờ channel mà không ai gửi.",
      "Phát hiện: thread dump (jstack tự báo deadlock giữa các monitor Java), Go runtime báo 'all goroutines are asleep' khi mọi goroutine đều chặn, DB tự phát hiện và hủy một transaction. Livelock (các bên liên tục nhường nhau nên không ai tiến được) và starvation là các vấn đề cùng họ cần phân biệt.",
    ],
    followUps: [
      {
        question: "Livelock khác deadlock thế nào?",
        answer: "Deadlock: các bên dừng hẳn, chờ nhau mãi. Livelock: các bên vẫn đang chạy nhưng liên tục nhường nhau hay retry đồng loạt nên không ai tiến được (hai người tránh nhau trên hành lang). Thêm ngẫu nhiên vào thời gian thử lại thường giải quyết được livelock.",
      },
      {
        question: "Phát hiện deadlock trong ứng dụng Java hay Go thế nào?",
        answer: "Java: jstack hay thread dump tự báo deadlock giữa các monitor và ReentrantLock. Go: runtime báo 'all goroutines are asleep' khi mọi goroutine đều chặn, còn deadlock một phần thì xem goroutine dump để thấy các goroutine chờ khóa lẫn nhau.",
      },
      {
        question: "Deadlock xuyên service xảy ra thế nào?",
        answer: "Service A gọi đồng bộ B, B gọi lại A, và cả hai có thread pool giới hạn. Dưới tải, mọi thread của A chờ B, mọi thread của B chờ A, không ai còn thread để phục vụ. Tránh gọi vòng đồng bộ và dùng pool riêng cho lời gọi đi và lời gọi đến.",
      },
    ],
  },
  {
    id: "network-middle-30",
    level: "middle",
    section: "I/O & concurrency",
    topics: ["littles-law", "queueing", "capacity", "utilization"],
    question: "Định luật Little (L = λ × W) là gì và dùng thế nào để định cỡ thread pool, connection pool? Vì sao latency tăng vọt khi mức sử dụng tài nguyên tiến gần 100%?",
    answer: "Định luật Little: số yêu cầu đang ở trong hệ thống (L) bằng tốc độ đến (λ) nhân thời gian trung bình mỗi yêu cầu ở trong hệ thống (W). Ví dụ 500 request mỗi giây, mỗi request giữ kết nối DB 20ms, thì trung bình cần 500 × 0,02 = 10 kết nối đồng thời, nên pool cỡ 15–20 là đủ cho dao động. Theo lý thuyết hàng đợi, thời gian chờ tăng phi tuyến khi mức sử dụng tiến gần 100% (với hàng đợi đơn giản, tỉ lệ với ρ / (1 - ρ)), nên hệ thống chạy ở 95% sử dụng có latency cao hơn rất nhiều so với 70%.",
    explanation: [
      "Định luật Little đúng với mọi hệ thống ổn định, không phụ thuộc phân phối. Nó cho phép ước lượng nhanh: biết throughput và latency thì suy ra mức đồng thời cần có (số thread, số kết nối, số worker). Ngược lại, biết giới hạn đồng thời và latency thì suy ra throughput tối đa.",
      "Với mức sử dụng ρ, hàng đợi M/M/1 có thời gian chờ trung bình tỉ lệ với ρ / (1 - ρ): ở 50% là 1 đơn vị, ở 90% là 9, ở 99% là 99. Đây là lý do 'CPU 90% vẫn còn 10%' là ảo tưởng: latency đã tăng mạnh từ trước khi chạm 100%, và đợt tăng đột biến nhỏ cũng gây hàng đợi dài.",
      "Ứng dụng thực tế: đặt mục tiêu sử dụng khoảng 60–70% cho tài nguyên nằm trên đường request nhạy latency, giữ dư địa cho đột biến, dùng giới hạn đồng thời (thay vì hàng đợi không giới hạn) để latency không tăng vô hạn khi quá tải, và đo độ dài hàng đợi như một chỉ số saturation.",
    ],
    followUps: [
      {
        question: "Áp dụng định luật Little để kiểm tra kết quả load test thế nào?",
        answer: "Throughput đo được nhân latency trung bình phải xấp xỉ số request đang xử lý đồng thời (số virtual user trong closed model). Nếu không khớp, có thể công cụ tạo tải đang là nút cổ chai hay có hàng đợi ẩn chưa được đo.",
      },
      {
        question: "Vì sao pool lớn hơn không giảm latency khi DB đã bão hòa?",
        answer: "Khi DB đã dùng hết CPU hay I/O, thêm kết nối chỉ làm tăng số yêu cầu chờ bên trong DB. Theo định luật Little, cùng throughput mà nhiều yêu cầu đồng thời hơn nghĩa là thời gian mỗi yêu cầu dài hơn.",
      },
      {
        question: "Tail latency liên quan thế nào tới mức sử dụng?",
        answer: "Ở mức sử dụng cao, phân phối thời gian chờ có đuôi dài: phần lớn request vẫn nhanh nhưng một phần nhỏ chờ rất lâu sau một đợt dồn dập. p99 tăng nhanh hơn nhiều so với trung bình khi tiến gần bão hòa.",
      },
    ],
  },
  {
    id: "network-senior-08",
    level: "senior",
    section: "I/O & concurrency",
    topics: ["fsync", "durability", "storage"],
    question: "Vì sao write() thành công chưa có nghĩa dữ liệu đã nằm an toàn trên đĩa? fsync có vai trò gì với độ bền của DB và queue?",
    answer: "write() chỉ chép dữ liệu vào page cache của kernel. Dữ liệu được ghi xuống đĩa sau đó, bất đồng bộ. Mất điện hay kernel crash trước lúc đó là mất dữ liệu. fsync buộc kernel ghi dữ liệu (và metadata) xuống thiết bị lưu trữ và chờ xác nhận. Nó chậm, nên các hệ thống đánh đổi giữa độ bền và throughput qua tần suất fsync.",
    explanation: [
      "DB dùng write-ahead log: ghi log rồi fsync trước khi báo commit thành công. PostgreSQL synchronous_commit=off hay Redis appendfsync everysec là chọn cách fsync ít hơn để nhanh hơn, chấp nhận mất khoảng dữ liệu của tối đa một giây khi crash. Đây là quyết định nghiệp vụ, cần được ghi rõ.",
      "Kafka mặc định không fsync mỗi lần ghi mà dựa vào replication: dữ liệu được coi là bền khi đã nằm trong page cache của nhiều broker (acks=all với min.insync.replicas). Giả định là các broker không cùng mất điện một lúc, tức là đánh đổi độ bền trên một máy lấy độ bền nhờ nhân bản.",
      "Bẫy ở tầng ứng dụng: ghi file cấu hình hay trạng thái bằng cách ghi đè trực tiếp, crash giữa chừng là file hỏng. Cách đúng: ghi ra file tạm, fsync file đó, rename đè lên file đích (rename là nguyên tử), rồi fsync thư mục chứa. Đây chính là cách hàm atomic_write của crawler trong dự án nên làm.",
    ],
    followUps: [
      {
        question: "O_DIRECT dùng khi nào?",
        answer: "Bỏ qua page cache, ghi và đọc trực tiếp với thiết bị. Database có cache riêng (InnoDB buffer pool) dùng để tránh cache hai lần. Đòi hỏi buffer căn chỉnh và tự quản lý cache, nên ứng dụng thường không nên dùng.",
      },
      {
        question: "fdatasync khác fsync thế nào?",
        answer: "fdatasync chỉ ghi dữ liệu và metadata cần thiết để đọc lại dữ liệu (như kích thước file), bỏ qua metadata không quan trọng (thời gian sửa đổi), nên nhanh hơn. Đủ cho file log nối thêm của database.",
      },
      {
        question: "Ổ đĩa cloud có đảm bảo dữ liệu sau fsync không?",
        answer: "Đĩa mạng như EBS hay Persistent Disk được sao chép trong zone và xác nhận ghi sau khi bền vững trong hệ thống lưu trữ, nên fsync có ý nghĩa. Ổ local NVMe tạm thời (instance store) mất dữ liệu khi máy bị dừng hay thay thế, dù đã fsync.",
      },
    ],
  },
  {
    id: "network-senior-09",
    level: "senior",
    section: "I/O & concurrency",
    topics: ["zero-copy", "sendfile", "performance"],
    question: "Zero-copy (sendfile) là gì và vì sao Kafka hay Nginx phục vụ file rất nhanh?",
    answer: "Gửi file theo cách thông thường cần chép dữ liệu từ page cache lên bộ nhớ ứng dụng rồi chép ngược xuống socket buffer, kèm nhiều lần chuyển giữa user space và kernel. sendfile yêu cầu kernel chuyển dữ liệu từ page cache thẳng ra socket, không qua ứng dụng, nên tiết kiệm CPU và băng thông bộ nhớ.",
    explanation: [
      "Kafka lưu message trên đĩa đúng ở định dạng gửi qua mạng. Khi consumer đọc dữ liệu vừa ghi (vẫn còn trong page cache), broker dùng sendfile để gửi thẳng, gần như không tốn CPU. Đây là một lý do Kafka đạt throughput rất cao trên phần cứng thường.",
      "Giới hạn: zero-copy không áp dụng được khi phải biến đổi dữ liệu. Với TLS, dữ liệu phải được mã hóa, nên Kafka bật SSL mất lợi thế này. Kernel TLS (kTLS) cho phép kernel tự mã hóa và khôi phục phần nào lợi ích. Nén hay đổi định dạng ở broker cũng phá vỡ zero-copy.",
      "Bài học thiết kế chung: tránh chép và chuyển đổi dữ liệu không cần thiết trên đường đi nóng. Ví dụ phục vụ file tĩnh bằng Nginx hoặc object storage thay vì đọc file vào ứng dụng rồi trả ra.",
    ],
    followUps: [
      {
        question: "splice và sendfile khác nhau thế nào?",
        answer: "sendfile chuyển dữ liệu từ file sang socket. splice chuyển dữ liệu giữa hai file descriptor bất kỳ qua một pipe, hữu ích cho proxy chuyển tiếp từ socket này sang socket khác mà không đưa dữ liệu lên user space.",
      },
      {
        question: "Vì sao bật TLS trên Kafka làm tăng CPU đáng kể?",
        answer: "Dữ liệu phải được mã hóa trong user space trước khi gửi, nên không còn dùng được sendfile và phải sao chép qua bộ nhớ của tiến trình. Kernel TLS (kTLS) cho phép kernel tự mã hóa, khôi phục một phần lợi ích zero-copy.",
      },
      {
        question: "Ứng dụng Java hay Go dùng zero-copy thế nào?",
        answer: "Java: FileChannel.transferTo dùng sendfile bên dưới. Go: io.Copy từ *os.File sang *net.TCPConn tự dùng sendfile hay splice trên Linux khi có thể. Netty có FileRegion cho mục đích này.",
      },
    ],
  },

  // ---------- 6. Linux khi vận hành ----------
  {
    id: "network-middle-19",
    level: "middle",
    section: "Linux khi vận hành",
    topics: ["load-average", "cpu", "linux"],
    question: "Load average trên Linux nghĩa là gì? Load 8 trên máy 4 core có đáng lo không?",
    answer: "Load average là số task trung bình (trong 1, 5, 15 phút) đang chạy, chờ CPU, hoặc chờ I/O không ngắt được (trạng thái D). Trên Linux nó không chỉ phản ánh CPU. Load 8 trên 4 core nghĩa là có hàng đợi, nhưng phải xem tiếp đó là thiếu CPU hay đang chờ đĩa hoặc mạng.",
    explanation: [
      "Vì Linux tính cả task ở trạng thái D, load cao mà CPU rảnh thường do I/O: đĩa chậm, NFS treo, hay storage mạng có vấn đề. So sánh với %iowait trong top, và cột r (chờ CPU) và b (chặn ở I/O) trong vmstat.",
      "So sánh ba con số để biết xu hướng: load 1 phút cao hơn 15 phút là tải đang tăng. Load chia cho số core lớn hơn 1 kéo dài là có hàng đợi. Nhưng latency ứng dụng mới là chỉ số quan trọng: load cao mà latency vẫn ổn thì chưa cần hành động gấp.",
      "Quy trình kiểm tra nhanh hay dùng (theo Brendan Gregg): uptime, dmesg | tail, vmstat 1, mpstat -P ALL 1, pidstat 1, iostat -xz 1, free -m, sar -n DEV 1, sar -n TCP,ETCP 1, top. Mười lệnh này trong vòng 60 giây cho bức tranh tổng thể CPU, bộ nhớ, đĩa và mạng.",
    ],
    followUps: [
      {
        question: "iowait cao có luôn nghĩa là đĩa chậm không?",
        answer: "Không hẳn: iowait là thời gian CPU rảnh trong khi có I/O đang chờ. Hệ thống ít việc CPU mà có I/O sẽ có iowait cao dù đĩa vẫn ổn. Xem iostat -x (await, %util, độ dài hàng đợi) để đánh giá chính thiết bị.",
      },
      {
        question: "Steal time trên máy ảo cloud là gì?",
        answer: "Phần trăm thời gian CPU ảo muốn chạy nhưng hypervisor đang cho máy khác dùng CPU vật lý. Steal cao kéo dài (thường trên instance burstable hết credit) làm ứng dụng chậm dù CPU trong máy trông không cao.",
      },
      {
        question: "Chạy mười lệnh kiểm tra nhanh trong 60 giây đầu tiên nhằm mục đích gì?",
        answer: "Có bức tranh tổng thể CPU, bộ nhớ, đĩa và mạng trước khi đi sâu, tránh lao vào một giả thuyết sai. Mỗi lệnh loại trừ hay khoanh vùng một nhóm nguyên nhân.",
      },
    ],
  },
  {
    id: "network-middle-20",
    level: "middle",
    section: "Linux khi vận hành",
    topics: ["signals", "sigterm", "graceful-shutdown", "pid1"],
    question: "SIGTERM, SIGKILL và SIGINT khác nhau thế nào? Vì sao ứng dụng chạy trong container đôi khi không nhận được SIGTERM?",
    answer: "SIGTERM yêu cầu process kết thúc một cách lịch sự và có thể được bắt để dọn dẹp. SIGINT tương tự, phát ra khi nhấn Ctrl+C. SIGKILL giết ngay lập tức, không bắt được. Trong container, nếu ứng dụng được chạy qua một shell (shell form của CMD), thì shell là PID 1 và không chuyển tiếp tín hiệu, nên ứng dụng không bao giờ nhận SIGTERM và bị SIGKILL sau thời gian chờ.",
    explanation: [
      "Kubernetes và Docker gửi SIGTERM, chờ grace period (mặc định 30 giây và 10 giây tương ứng), rồi gửi SIGKILL. Ứng dụng không bắt SIGTERM thì mất request đang xử lý, không đóng kết nối DB, không commit offset của consumer.",
      "PID 1 trong Linux đặc biệt: kernel không áp dụng hành vi mặc định của tín hiệu cho nó, nên nếu ứng dụng là PID 1 mà không cài handler thì SIGTERM bị bỏ qua. PID 1 cũng phải dọn các process con zombie. Giải pháp: dùng exec form (CMD [\"./app\"]), trong script khởi động dùng exec ./app, hoặc dùng init nhỏ như tini hay docker run --init.",
      "Kiểm tra: docker stop với một container mất đúng 10 giây mới dừng là dấu hiệu ứng dụng không nhận SIGTERM. Ứng dụng đúng chuẩn dừng trong vài giây sau khi hoàn tất request đang xử lý.",
    ],
    example: String.raw`# Sai: shell là PID 1, không chuyển tiếp SIGTERM
CMD ./server --port 8080
# Đúng: exec form
CMD ["./server", "--port", "8080"]
# Trong entrypoint.sh
exec ./server "$@"`,
    followUps: [
      {
        question: "Process zombie là gì và vì sao PID 1 phải dọn chúng?",
        answer: "Process con đã kết thúc nhưng cha chưa gọi wait() để lấy trạng thái thoát, vẫn chiếm một mục trong bảng process. Process mồ côi được gán cho PID 1, nên PID 1 phải dọn chúng. Ứng dụng thông thường làm PID 1 không làm việc này, và zombie tích tụ có thể làm cạn giới hạn số process.",
      },
      {
        question: "SIGHUP thường được dùng cho mục đích gì ở daemon?",
        answer: "Theo quy ước, nhiều daemon (Nginx, HAProxy) dùng SIGHUP để nạp lại cấu hình mà không cần restart. Ứng dụng có thể tự cài handler cho SIGHUP với cùng mục đích.",
      },
      {
        question: "Kiểm tra ứng dụng có xử lý SIGTERM đúng không thế nào?",
        answer: "Chạy docker stop hay kubectl delete pod và đo thời gian dừng: dừng gần như ngay khi xong việc đang dở là đúng, dừng đúng sau grace period (10 hay 30 giây) là ứng dụng không nhận tín hiệu và bị SIGKILL.",
      },
    ],
  },
  {
    id: "network-middle-28",
    level: "middle",
    section: "Linux khi vận hành",
    topics: ["containers", "namespaces", "cgroups", "docker"],
    question: "Container thực chất được tạo bởi những cơ chế nào của Linux? Container khác máy ảo ra sao?",
    answer: "Container là process bình thường được cô lập bằng namespaces (pid, net, mnt, uts, ipc, user: mỗi container thấy cây process, mạng, filesystem riêng) và bị giới hạn tài nguyên bằng cgroups (CPU, bộ nhớ, I/O, số process). Mọi container dùng chung kernel của host. Máy ảo có kernel riêng trên phần cứng ảo hóa.",
    explanation: [
      "Vì dùng chung kernel, container khởi động trong mili giây và tốn rất ít overhead, nhưng cô lập yếu hơn VM: một lỗ hổng kernel có thể cho thoát khỏi container. Vì vậy workload không tin cậy (multi-tenant chạy code của khách) thường cần lớp cô lập mạnh hơn như gVisor, Kata Containers hay Firecracker.",
      "Hệ quả thực tế: container không có kernel riêng nên các tham số sysctl phần lớn dùng chung với host. Lệnh như top hay free trong container (không có lxcfs) hiện tài nguyên của cả máy chứ không phải giới hạn của container. Đó là lý do các runtime cũ cấu hình sai heap hay thread pool.",
      "Image là các lớp filesystem chồng lên nhau (overlayfs). Chạy với user không phải root, filesystem chỉ đọc, bỏ bớt capability, và image tối thiểu (distroless) để giảm bề mặt tấn công.",
    ],
    followUps: [
      {
        question: "User namespace giúp gì cho bảo mật container?",
        answer: "Ánh xạ root trong container sang một user không có đặc quyền trên host. Nếu thoát được khỏi container, kẻ tấn công chỉ có quyền của user thường trên host. Kubernetes hỗ trợ qua hostUsers: false.",
      },
      {
        question: "Vì sao lệnh free hay top trong container hiển thị bộ nhớ của cả máy?",
        answer: "Chúng đọc /proc/meminfo, vốn phản ánh toàn bộ host chứ không phải cgroup. Muốn biết giới hạn thật thì đọc từ cgroup (memory.max, memory.current) hay dùng lxcfs để /proc phản ánh giới hạn của container.",
      },
      {
        question: "Overlay filesystem của image ảnh hưởng hiệu năng ghi thế nào?",
        answer: "Ghi vào file có sẵn trong image phải sao chép cả file lên lớp ghi (copy-up) trước. Ghi nhiều hay file lớn trên lớp container chậm và làm đầy đĩa node. Dữ liệu cần ghi nhiều nên nằm trên volume.",
      },
    ],
  },
  {
    id: "network-senior-10",
    level: "senior",
    section: "Linux khi vận hành",
    topics: ["troubleshooting", "latency", "tcpdump", "strace"],
    question: "Một service bỗng chậm mà log ứng dụng không cho thấy gì bất thường. Bạn dùng công cụ cấp hệ thống nào để khoanh vùng?",
    answer: "Đi từ ngoài vào trong: xác định chậm ở đâu bằng tracing hoặc metric (client, mạng, server, dependency). Trên máy: kiểm tra tài nguyên (CPU, throttling, bộ nhớ, đĩa, mạng), rồi dùng công cụ quan sát process (strace hay perf để xem process đang làm gì, ss để xem hàng đợi socket, tcpdump để xem retransmit và độ trễ mạng thực tế).",
    explanation: [
      "Phương pháp USE (Utilization, Saturation, Errors) cho mỗi tài nguyên giúp không bỏ sót: CPU (mpstat, throttling của cgroup), bộ nhớ (swap, áp lực bộ nhớ trong /proc/pressure), đĩa (iostat -x: await, %util), mạng (sar -n EDEV, retransmit qua nstat hay ss -ti).",
      "ss -ltn cho thấy Recv-Q của socket đang lắng nghe. Nếu nó gần bằng backlog thì ứng dụng accept không kịp. ss -ti cho RTT và số lần retransmit theo từng kết nối. tcpdump hoặc Wireshark cho biết chính xác thời gian giữa request và response trên dây, phân định được là mạng chậm hay ứng dụng chậm trả lời.",
      "strace -f -T -p <pid> cho biết syscall nào tốn thời gian (chờ futex là tranh chấp lock, chờ connect là mạng hay DNS). perf top hoặc profiler của runtime cho biết CPU đang ở đâu. Công cụ eBPF (bcc, bpftrace) đo được độ trễ ở mức kernel với chi phí thấp, an toàn hơn strace trên production.",
    ],
    example: String.raw`ss -ltn                        # Recv-Q của listener
ss -ti dst 10.0.0.12           # rtt, retrans theo kết nối
tcpdump -i any -nn port 5432 -w db.pcap
strace -f -T -e trace=network -p <pid>`,
    followUps: [
      {
        question: "Vì sao strace có thể làm chậm process đáng kể và có cách nào an toàn hơn?",
        answer: "strace dùng ptrace, dừng process ở mỗi syscall để kernel báo cho strace, có thể làm chậm nhiều lần. Công cụ dựa trên eBPF (bpftrace, bcc, perf trace) thu thập trong kernel với chi phí thấp hơn nhiều, an toàn hơn trên production.",
      },
      {
        question: "Đọc retransmit trong ss -ti thế nào?",
        answer: "Trường retrans hiển thị số gói đang và đã được gửi lại, rtt là RTT trung bình và độ lệch. Retransmit tăng nghĩa là mất gói trên đường truyền, có thể do mạng nghẽn hay lỗi thiết bị, và làm tăng latency rõ rệt.",
      },
      {
        question: "Phương pháp USE áp dụng cho mạng thế nào?",
        answer: "Utilization: băng thông đã dùng so với khả năng của interface. Saturation: hàng đợi gửi, gói bị bỏ, retransmit. Errors: lỗi của interface (sar -n EDEV, ip -s link).",
      },
    ],
  },
  {
    id: "network-senior-11",
    level: "senior",
    section: "Linux khi vận hành",
    topics: ["backlog", "somaxconn", "syn-queue", "connection-refused"],
    question: "Khi traffic tăng đột biến, client nhận lỗi connection timeout hoặc connection refused dù server vẫn chạy. Accept queue và backlog liên quan thế nào?",
    answer: "Kernel giữ hai hàng đợi cho mỗi socket lắng nghe: SYN queue (kết nối đang bắt tay) và accept queue (đã bắt tay xong, chờ ứng dụng gọi accept). Kích thước accept queue bằng giá trị nhỏ hơn giữa backlog ứng dụng truyền vào listen() và net.core.somaxconn. Khi đầy, kernel bỏ qua gói, khiến client retry SYN rồi timeout, hoặc trả RST tùy cấu hình.",
    explanation: [
      "Nguyên nhân gốc thường là ứng dụng accept chậm: event loop bị chặn, thread chấp nhận kết nối bận, GC pause dài, hoặc CPU bị throttle. Tăng backlog chỉ giúp hấp thụ đợt đột biến ngắn, không giúp được khi ứng dụng chậm kéo dài.",
      "Quan sát: nstat -az | grep -i listen (ListenOverflows, ListenDrops tăng là có tràn), ss -ltn xem Recv-Q (số đang chờ) so với Send-Q (kích thước tối đa). Client thấy độ trễ kết nối khoảng 1 giây, rồi 3 giây, do thời gian retransmit SYN, là dấu hiệu điển hình.",
      "Lỗi connection refused (RST ngay) thường có nghĩa không có process nào lắng nghe cổng đó: ứng dụng chưa khởi động xong, bind sai địa chỉ (127.0.0.1 thay vì 0.0.0.0 trong container), hoặc pod đã nhận traffic trước khi sẵn sàng vì readiness probe sai.",
    ],
    followUps: [
      {
        question: "SYN cookies là gì?",
        answer: "Khi SYN queue đầy (có thể do tấn công SYN flood), kernel không lưu trạng thái cho kết nối đang bắt tay mà mã hóa thông tin vào số thứ tự trả về trong SYN-ACK. Kết nối hợp lệ vẫn được thiết lập khi client trả ACK. Bật bằng net.ipv4.tcp_syncookies.",
      },
      {
        question: "Tăng somaxconn có đủ khi ứng dụng accept chậm không?",
        answer: "Không. Backlog lớn hơn chỉ cho phép xếp hàng nhiều kết nối hơn, và các kết nối đó vẫn chờ lâu. Nguyên nhân gốc (event loop bị chặn, thiếu thread accept, GC pause) mới cần sửa.",
      },
      {
        question: "Vì sao ứng dụng trong container bind 127.0.0.1 thì không nhận được kết nối?",
        answer: "Trong container, 127.0.0.1 chỉ là loopback của network namespace riêng, nên kết nối từ bên ngoài container (qua IP của pod hay port mapping) không tới được. Phải bind 0.0.0.0 hay đúng địa chỉ của interface.",
      },
    ],
  },
  {
    id: "network-senior-12",
    level: "senior",
    section: "Linux khi vận hành",
    topics: ["nat", "snat", "port-exhaustion", "cloud"],
    question: "Vì sao service gọi nhiều tới một API bên ngoài qua NAT gateway có thể gặp lỗi kết nối lẻ tẻ khi traffic cao?",
    answer: "NAT gateway dịch mọi kết nối ra ngoài sang một hoặc vài IP công khai. Mỗi kết nối tới cùng một đích (IP và cổng) cần một cổng nguồn riêng trên IP công khai đó, nên có giới hạn khoảng 55.000–64.000 kết nối đồng thời mỗi đích mỗi IP. Kết nối ngắn hạn cộng TIME_WAIT làm cạn cổng (SNAT port exhaustion), và kết nối mới bị từ chối hoặc timeout.",
    explanation: [
      "Triệu chứng: lỗi kết nối tăng theo traffic, chỉ với một vài đích cụ thể (một payment API, S3 nếu không dùng VPC endpoint), trong khi CPU và bộ nhớ đều bình thường. Metric của NAT gateway (ErrorPortAllocation trên AWS, SNAT connection count trên Azure) cho thấy rõ.",
      "Biện pháp: tái sử dụng kết nối (keep-alive, pool) là quan trọng nhất. Gắn thêm IP công khai cho NAT để nhân số cổng. Dùng VPC endpoint hay private link cho dịch vụ cloud để traffic không qua NAT. Phân bổ outbound qua nhiều gateway.",
      "NAT còn có idle timeout riêng (AWS NAT gateway là 350 giây). Kết nối dài hạn im lặng lâu hơn sẽ bị xóa mà không báo. Cần đặt keepalive ngắn hơn. Đây là một ví dụ tốt cho thấy kiến thức mạng tầng thấp quyết định độ ổn định của ứng dụng.",
    ],
    followUps: [
      {
        question: "VPC endpoint (gateway và interface) giúp gì với vấn đề NAT?",
        answer: "Traffic tới dịch vụ cloud (S3, DynamoDB, ECR) đi qua endpoint riêng trong VPC thay vì qua NAT gateway, nên không tốn cổng SNAT, không tốn phí xử lý của NAT, và an toàn hơn vì không ra internet.",
      },
      {
        question: "Vì sao các lời gọi ra ngoài tới cùng một đích dễ cạn cổng hơn tới nhiều đích?",
        answer: "Bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích) phải duy nhất. Với cùng một đích, chỉ cổng nguồn thay đổi được, nên số kết nối đồng thời bị giới hạn bởi số cổng của mỗi IP công khai của NAT.",
      },
      {
        question: "Đo số kết nối đang qua NAT gateway thế nào?",
        answer: "Dùng metric của nhà cung cấp cloud (ActiveConnectionCount, ErrorPortAllocation, PacketsDropCount trên AWS), cảnh báo khi lỗi cấp phát cổng khác 0, và đối chiếu với metric kết nối của ứng dụng.",
      },
    ],
  },
  {
    id: "network-senior-13",
    level: "senior",
    section: "Linux khi vận hành",
    topics: ["conntrack", "netfilter", "kubernetes", "packet-drop"],
    question: "Bảng conntrack đầy gây ra triệu chứng gì, vì sao hay gặp trên node Kubernetes hay máy chủ nhiều kết nối ngắn, và xử lý thế nào?",
    answer: "Netfilter theo dõi trạng thái mọi kết nối đi qua (cần cho NAT, kube-proxy iptables, firewall có trạng thái) trong bảng conntrack có giới hạn (nf_conntrack_max). Khi đầy, kernel bỏ gói của kết nối mới và log 'nf_conntrack: table full, dropping packet'. Triệu chứng: kết nối mới thất bại hay timeout ngẫu nhiên, DNS lỗi lẻ tẻ, trong khi CPU và bộ nhớ bình thường. Xử lý: tăng giới hạn (đổi lại tốn bộ nhớ), giảm thời gian giữ mục (timeout cho TIME_WAIT, UDP), giảm kết nối ngắn bằng keep-alive, và bỏ theo dõi cho traffic không cần (NOTRACK).",
    explanation: [
      "Node Kubernetes dùng kube-proxy chế độ iptables hay IPVS: mọi kết nối tới Service đều đi qua NAT nên đều có mục conntrack. Pod tạo hàng nghìn kết nối ngắn mỗi giây (HTTP không keep-alive, truy vấn DNS qua UDP) làm bảng đầy nhanh, vì mỗi mục còn được giữ một thời gian sau khi kết nối kết thúc.",
      "DNS qua UDP là thủ phạm hay gặp: mỗi truy vấn tạo một mục UDP giữ khoảng 30 giây hay hơn. Có cả race condition đã biết trong conntrack với truy vấn A và AAAA gửi song song gây timeout 5 giây. NodeLocal DNSCache giúp giảm cả hai vấn đề.",
      "Chẩn đoán: conntrack -S (thống kê, cột drop và insert_failed), so sánh conntrack -C với nf_conntrack_max, và dmesg tìm thông báo table full. Cilium với eBPF có thể thay kube-proxy và dùng bảng theo dõi riêng hiệu quả hơn, giảm phụ thuộc vào conntrack của netfilter.",
    ],
    example: String.raw`dmesg | grep -i conntrack
sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max
conntrack -S | head        # insert_failed, drop
# Tăng giới hạn (cân nhắc bộ nhớ)
sysctl -w net.netfilter.nf_conntrack_max=1048576`,
    followUps: [
      {
        question: "Vì sao truy vấn DNS trong Kubernetes đôi khi mất đúng 5 giây?",
        answer: "Race condition trong conntrack khi hai gói UDP (truy vấn A và AAAA) từ cùng socket được gửi gần như cùng lúc qua NAT. Một gói bị bỏ, và resolver chờ hết timeout mặc định 5 giây mới thử lại. Giải pháp: single-request-reopen trong resolv.conf, dùng TCP cho DNS, hay NodeLocal DNSCache.",
      },
      {
        question: "NOTRACK dùng khi nào?",
        answer: "Với traffic không cần NAT hay firewall có trạng thái, ví dụ traffic UDP khối lượng lớn tới một cổng cố định hay traffic nội bộ qua loopback. Đánh dấu bỏ theo dõi trong bảng raw của iptables để không tốn mục conntrack.",
      },
      {
        question: "Bảng conntrack lớn tốn bao nhiêu bộ nhớ?",
        answer: "Mỗi mục khoảng 300 byte, nên 1 triệu mục khoảng 300MB bộ nhớ kernel. Nên tăng hashsize tương ứng (nf_conntrack_buckets) để tra cứu vẫn nhanh khi bảng lớn.",
      },
    ],
  },

  // ---------- 7. Mạng trên cloud ----------
  {
    id: "network-middle-31",
    level: "middle",
    section: "Mạng trên cloud",
    topics: ["vpc", "subnet", "nat-gateway", "security-group"],
    question: "Thiết kế mạng VPC cơ bản cho một ứng dụng web trên cloud: subnet public và private, internet gateway, NAT gateway, security group và network ACL đóng vai trò gì?",
    answer: "Subnet public có route tới internet gateway, chỉ chứa thành phần cần nhận traffic trực tiếp từ internet (load balancer, NAT gateway, bastion nếu có). Subnet private không có route vào từ internet, chứa ứng dụng và database. Chúng ra internet (gọi API ngoài, tải gói) qua NAT gateway. Security group là firewall có trạng thái gắn với từng tài nguyên, cho phép theo nguồn và đích (kể cả theo security group khác). Network ACL là firewall không trạng thái ở mức subnet, thường để mặc định và chỉ dùng cho chặn thô.",
    explanation: [
      "Mô hình ba tầng phổ biến trải trên ít nhất hai hay ba availability zone: subnet public cho load balancer, subnet private cho ứng dụng, subnet private riêng (không có route ra internet) cho database. Mỗi zone một NAT gateway để tránh phụ thuộc chéo zone và phí truyền dữ liệu giữa zone.",
      "Security group tham chiếu lẫn nhau: database chỉ cho phép cổng 5432 từ security group của ứng dụng, ứng dụng chỉ cho phép từ security group của load balancer. Nhờ vậy quy tắc không phụ thuộc IP thay đổi theo autoscaling, và mặc định mọi thứ khác bị chặn.",
      "Truy cập quản trị không nên qua SSH mở ra internet. Dùng dịch vụ quản lý phiên của cloud (SSM Session Manager, IAP), có xác thực theo danh tính và audit, không cần mở cổng nào.",
    ],
    followUps: [
      {
        question: "Security group và network ACL khác nhau ở điểm nào quan trọng?",
        answer: "Security group có trạng thái: cho phép chiều vào thì chiều trả lời tự được phép, và chỉ có quy tắc cho phép. Network ACL không trạng thái: phải cho phép cả chiều trả lời (dải cổng tạm), có cả quy tắc từ chối, và áp dụng theo thứ tự số.",
      },
      {
        question: "Vì sao không nên đặt database trong subnet public dù có security group chặn?",
        answer: "Một lỗi cấu hình security group (mở 0.0.0.0/0 khi debug) là đủ để database lộ ra internet. Subnet private không có đường vào từ internet là lớp bảo vệ thứ hai không phụ thuộc vào việc cấu hình security group đúng.",
      },
      {
        question: "Phí truyền dữ liệu nào hay gây bất ngờ trong VPC?",
        answer: "Traffic qua NAT gateway (tính theo GB), traffic giữa các availability zone (tính cả hai chiều), và traffic ra internet. Service nói chuyện nhiều với nhau xuyên zone hay gọi S3 qua NAT thay vì VPC endpoint có thể tạo hóa đơn lớn.",
      },
    ],
  },
  {
    id: "network-senior-14",
    level: "senior",
    section: "Mạng trên cloud",
    topics: ["vpc-peering", "privatelink", "transit-gateway", "hybrid-networking"],
    question: "Kết nối riêng giữa nhiều VPC, nhiều tài khoản và hệ thống on-premise: so sánh VPC peering, Transit Gateway, PrivateLink (endpoint service), VPN và Direct Connect. Chọn giải pháp nào cho từng tình huống?",
    answer: "VPC peering nối trực tiếp hai VPC, đơn giản và rẻ, nhưng không bắc cầu (A peer B, B peer C không có nghĩa A tới được C) và số kết nối tăng theo bình phương số VPC. Transit Gateway là hub trung tâm định tuyến giữa nhiều VPC và mạng on-premise, dễ quản lý ở quy mô lớn, có phí xử lý. PrivateLink công bố một service cụ thể qua endpoint trong VPC của bên dùng, không cần định tuyến giữa hai mạng và cho phép dải IP trùng nhau, phù hợp cho chia sẻ service giữa tài khoản hay với khách hàng. VPN qua internet rẻ và nhanh triển khai. Direct Connect là đường truyền riêng ổn định, băng thông cao cho hybrid quy mô lớn.",
    explanation: [
      "Peering và Transit Gateway nối hai mạng ở tầng định tuyến: mọi thứ trong mạng kia có thể tới được (tùy security group), và yêu cầu dải IP không trùng nhau. PrivateLink chỉ lộ ra đúng một service (qua network load balancer) dưới dạng một IP trong VPC của bên dùng. Phạm vi lộ hẹp hơn nhiều và không phụ thuộc dải IP.",
      "Với tổ chức nhiều tài khoản (mỗi team hay môi trường một tài khoản), Transit Gateway với bảng định tuyến tách biệt (production không tới được dev) là mô hình phổ biến. Kết hợp với VPC dùng chung cho dịch vụ nền tảng (DNS, egress tập trung, kiểm tra traffic).",
      "Hybrid với on-premise: bắt đầu bằng site-to-site VPN (hai đường hầm cho dự phòng), chuyển sang Direct Connect khi cần băng thông lớn hay độ trễ ổn định, giữ VPN làm dự phòng cho Direct Connect. DNS lai (Route 53 Resolver endpoint) để hai phía phân giải tên của nhau.",
    ],
    followUps: [
      {
        question: "Vì sao PrivateLink giải quyết được dải IP trùng nhau?",
        answer: "Bên dùng nhận một endpoint có IP thuộc dải của chính VPC họ, traffic được chuyển tiếp tới service của bên cung cấp qua hạ tầng của cloud mà không định tuyến giữa hai mạng. Hai VPC không cần biết dải IP của nhau.",
      },
      {
        question: "Egress tập trung qua một VPC dùng chung có lợi gì?",
        answer: "Một chỗ duy nhất để kiểm soát và giám sát traffic ra internet (firewall, lọc tên miền, ghi log), ít NAT gateway hơn, và chính sách nhất quán cho mọi tài khoản. Đổi lại là phí xử lý của Transit Gateway và một điểm cần thiết kế dự phòng tốt.",
      },
      {
        question: "Gọi dịch vụ SaaS bên thứ ba qua PrivateLink có lợi gì?",
        answer: "Traffic không đi qua internet công khai, không cần NAT hay IP công khai, giảm bề mặt tấn công và đáp ứng yêu cầu tuân thủ. Nhiều nhà cung cấp (Snowflake, MongoDB Atlas, Datadog) hỗ trợ endpoint PrivateLink.",
      },
    ],
  },
]);
