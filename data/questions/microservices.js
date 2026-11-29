// Microservices & DDD — thứ tự học: DDD chiến lược → DDD chiến thuật → tách service → giao tiếp → nhất quán dữ liệu → vận hành.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. DDD chiến lược ----------
  {
    id: "microservices-middle-01",
    level: "middle",
    section: "DDD chiến lược",
    topics: ["bounded-context", "ubiquitous-language", "event-storming"],
    question: "Bounded context và ubiquitous language là gì? Làm thế nào để tìm ra ranh giới bounded context trong một hệ thống thực tế, và nó liên quan gì tới việc chia microservice?",
    answer: "Bounded context là một ranh giới trong đó mỗi thuật ngữ có đúng một nghĩa và một mô hình nhất quán. Ubiquitous language là ngôn ngữ chung giữa dev và người nghiệp vụ trong ranh giới đó, xuất hiện cả trong code. Ranh giới được tìm qua việc lắng nghe nơi một từ đổi nghĩa ('khách hàng' với sales khác với kế toán), qua event storming, và theo luồng nghiệp vụ, đội ngũ, dữ liệu. Microservice tốt thường bằng hoặc nằm trong một bounded context, không bao giờ cắt ngang một context.",
    explanation: [
      "Ví dụ 'Sản phẩm': với catalog là mô tả, ảnh, thuộc tính. Với kho là SKU, vị trí, số lượng tồn. Với định giá là giá theo kênh và khuyến mãi. Cố gắng tạo một model Product chung phục vụ mọi người dẫn tới một class khổng lồ mà mọi team cùng sửa và không ai hiểu hết. Mỗi context nên có model riêng, liên kết với nhau qua id.",
      "Event storming: đưa dev và chuyên gia nghiệp vụ vào một phòng, viết các domain event (dạng quá khứ: 'Đơn hàng đã được đặt', 'Thanh toán đã được xác nhận') lên giấy dán theo dòng thời gian, rồi thêm command, actor, chính sách, và hệ thống ngoài. Các cụm event có ngôn ngữ và người phụ trách riêng, cùng những chỗ chuyển giao giữa các team, thường lộ ra ranh giới context.",
      "Tín hiệu ranh giới sai: một thay đổi nghiệp vụ nhỏ phải sửa nhiều service, hai service luôn deploy cùng nhau, service A liên tục cần đọc dữ liệu nội bộ của B, hay cùng một từ được dùng với nghĩa khác nhau trong một codebase. Ranh giới không cố định vĩnh viễn: hiểu biết về nghiệp vụ tăng lên thì ranh giới có thể cần điều chỉnh, và việc này rẻ hơn nhiều khi các context còn ở trong một modular monolith.",
    ],
    followUps: [
      {
        question: "Vì sao ubiquitous language phải xuất hiện cả trong code chứ không chỉ trong tài liệu?",
        answer: "Nếu nghiệp vụ nói 'hủy đơn' mà code là updateStatus(4), mỗi cuộc trao đổi cần một bước dịch và lỗi xuất hiện ở chỗ dịch sai. Đặt tên class, method, event theo đúng thuật ngữ (order.cancel(reason), OrderCancelled) giúp đọc code như đọc quy tắc nghiệp vụ, và làm lộ ra khi hai team dùng cùng từ với nghĩa khác.",
      },
      {
        question: "Một bounded context có thể gồm nhiều microservice không?",
        answer: "Có, ví dụ context thanh toán tách service xử lý giao dịch và service đối soát vì yêu cầu scale khác nhau, nhưng chúng cùng một team, cùng ngôn ngữ, và thay đổi phối hợp dễ. Điều nên tránh là một service chứa logic của nhiều context, hay một context bị cắt ngang giữa nhiều team.",
      },
      {
        question: "Event storming có những mức nào?",
        answer: "Big picture (toàn bộ nghiệp vụ, tìm ranh giới và điểm nghẽn), process modeling (một luồng cụ thể với command, policy, read model), và software design (chi tiết tới aggregate). Bắt đầu từ big picture để có bản đồ chung trước khi đi vào chi tiết thiết kế.",
      },
    ],
  },
  {
    id: "microservices-middle-02",
    level: "middle",
    section: "DDD chiến lược",
    topics: ["subdomain", "core-domain", "build-vs-buy"],
    question: "Core domain, supporting subdomain và generic subdomain khác nhau thế nào? Việc phân loại này ảnh hưởng ra sao tới cách đầu tư kỹ thuật?",
    answer: "Core domain là thứ tạo lợi thế cạnh tranh (thuật toán định giá của một sàn bất động sản, engine gợi ý của sàn thương mại điện tử): đầu tư người giỏi nhất, thiết kế cẩn thận, tự xây. Supporting subdomain cần cho nghiệp vụ nhưng không tạo khác biệt (quản lý khuyến mãi nội bộ): làm đủ tốt, đơn giản. Generic subdomain là vấn đề chung mọi công ty đều có (xác thực, gửi email, kế toán): mua hay dùng sẵn.",
    explanation: [
      "Sai lầm phổ biến là dồn công sức tự xây hệ thống xác thực hay message queue 'xịn', trong khi phần làm nên giá trị của sản phẩm lại được viết vội. Phân loại subdomain giúp chủ động quyết định nơi đáng chịu độ phức tạp và nơi nên chọn giải pháp nhàm chán nhất.",
      "Áp dụng DDD chiến thuật (aggregate, domain event, model phong phú) đáng giá nhất ở core domain, nơi quy tắc nghiệp vụ phức tạp và thay đổi nhiều. Ở supporting subdomain, CRUD đơn giản hay transaction script thường là đủ. Áp dụng DDD đầy đủ ở mọi nơi là over-engineering.",
      "Phân loại thay đổi theo thời gian và theo công ty: với một công ty fintech, thanh toán là core, còn với một shop online thì thanh toán là generic (dùng cổng thanh toán). Nên xem lại khi chiến lược kinh doanh thay đổi.",
    ],
    followUps: [
      {
        question: "Làm sao nhận ra một subdomain là core khi nghiệp vụ không nói rõ?",
        answer: "Hỏi: nếu làm tốt hơn đối thủ ở phần này thì khách hàng có chọn mình không, phần này có quy tắc phức tạp và thay đổi thường xuyên không, có thể mua sẵn mà không mất lợi thế không. Nơi tập trung các cuộc thảo luận nghiệp vụ căng thẳng nhất thường là core.",
      },
      {
        question: "Generic subdomain dùng giải pháp mua ngoài thì tích hợp thế nào để không làm bẩn core?",
        answer: "Đặt một anti-corruption layer dịch model của nhà cung cấp sang model của mình, để core chỉ làm việc với khái niệm của chính nó. Khi đổi nhà cung cấp, chỉ lớp này thay đổi.",
      },
      {
        question: "Supporting subdomain có nên giao cho đội thuê ngoài không?",
        answer: "Thường là phù hợp hơn so với core, vì không chứa lợi thế cạnh tranh và yêu cầu ổn định hơn. Nhưng vẫn cần hợp đồng giao tiếp rõ ràng với core, và tránh để subdomain đó trở thành phụ thuộc cứng chặn tốc độ phát triển của core.",
      },
    ],
  },
  {
    id: "microservices-senior-01",
    level: "senior",
    section: "DDD chiến lược",
    topics: ["context-mapping", "anti-corruption-layer", "integration-patterns"],
    question: "Context mapping là gì? Phân tích các kiểu quan hệ giữa các bounded context (customer-supplier, conformist, anti-corruption layer, open host service, shared kernel) và khi nào chọn kiểu nào.",
    answer: "Context map mô tả các bounded context và quan hệ tích hợp giữa chúng, gồm cả quan hệ quyền lực giữa các team. Customer-supplier: team upstream cân nhắc nhu cầu của team downstream. Conformist: downstream chấp nhận nguyên model của upstream vì không có tiếng nói. Anti-corruption layer: downstream dựng lớp dịch để bảo vệ model của mình. Open host service kèm published language: upstream công bố API hay schema ổn định cho nhiều consumer. Shared kernel: hai team cùng sở hữu một phần model chung, cần phối hợp chặt.",
    explanation: [
      "Context map không chỉ là sơ đồ kỹ thuật mà là bản đồ chính trị của tổ chức: nếu upstream là hệ thống legacy hay nhà cung cấp bên ngoài không đổi được, bạn là conformist hoặc phải dựng ACL. Nhận diện đúng quan hệ giúp đặt kỳ vọng thực tế và đầu tư đúng chỗ.",
      "ACL rất quan trọng khi tích hợp với legacy hay hệ thống bên thứ ba có model tệ hoặc khác biệt: lớp này dịch request, response, event sang khái niệm của context mình. Nó cũng là nơi đặt retry, cache, và xử lý lỗi của hệ thống ngoài. Chi phí là thêm code và thêm một nơi phải bảo trì khi upstream thay đổi.",
      "Open host service phù hợp khi một context phục vụ nhiều consumer (dịch vụ khách hàng, dịch vụ danh mục): thay vì làm tích hợp riêng cho từng bên, công bố một API hay schema event có version, được tài liệu hóa, ổn định. Shared kernel nên giữ rất nhỏ (vài kiểu dữ liệu chung như Money, CountryCode) vì nó làm hai team bị ràng buộc với nhau.",
    ],
    followUps: [
      {
        question: "Khi nào chấp nhận làm conformist thay vì xây ACL?",
        answer: "Khi model của upstream đủ tốt và gần với nhu cầu của bạn, khi tích hợp đơn giản, hay khi chi phí bảo trì ACL lớn hơn lợi ích. Ví dụ dùng nguyên model của một chuẩn ngành đã phổ biến. Nếu model upstream rò rỉ khắp core domain của bạn thì nên dựng ACL.",
      },
      {
        question: "ACL được đặt ở đâu trong kiến trúc: trong service hay thành service riêng?",
        answer: "Thường là một module trong service downstream (adapter trong kiến trúc hexagonal). Chỉ tách thành service riêng khi nhiều context cùng cần một lớp dịch cho cùng một hệ thống legacy, hay khi lớp dịch có yêu cầu vận hành riêng.",
      },
      {
        question: "Published language khác API thông thường thế nào?",
        answer: "Published language là một định dạng trao đổi được định nghĩa và tài liệu hóa rõ ràng, độc lập với model nội bộ của bên công bố (ví dụ schema event có version trong schema registry). Model nội bộ thay đổi tự do miễn là bản dịch sang published language vẫn giữ tương thích.",
      },
    ],
  },

  // ---------- 2. DDD chiến thuật ----------
  {
    id: "microservices-middle-03",
    level: "middle",
    section: "DDD chiến thuật",
    topics: ["aggregate", "invariants", "transaction-boundary"],
    question: "Aggregate là gì và vì sao nó là ranh giới của tính nhất quán và transaction? Thiết kế kích thước aggregate thế nào: lớn quá hay nhỏ quá đều gây vấn đề gì?",
    answer: "Aggregate là một cụm entity và value object được xử lý như một đơn vị, có một aggregate root là cửa vào duy nhất. Mọi bất biến (invariant) bên trong aggregate luôn đúng sau mỗi transaction. Quy tắc: mỗi transaction chỉ sửa một aggregate, tham chiếu tới aggregate khác bằng id, và nhất quán giữa các aggregate đạt được dần qua domain event. Aggregate quá lớn gây tranh chấp và tải dữ liệu thừa. Quá nhỏ thì bất biến bị phân tán và không bảo vệ được.",
    explanation: [
      "Ví dụ Order gồm OrderLine: bất biến 'tổng tiền bằng tổng các dòng, và không vượt hạn mức tín dụng của đơn' phải được kiểm tra mỗi khi thêm dòng. Vì vậy OrderLine nằm trong aggregate Order, và chỉ được thêm qua order.addLine(...). Bên ngoài không ai sửa trực tiếp OrderLine.",
      "Aggregate quá lớn: đặt mọi Order bên trong Customer. Mỗi lần thêm đơn phải tải và khóa cả khách hàng cùng hàng nghìn đơn cũ, và hai đơn đặt cùng lúc tranh nhau một version, gây lỗi optimistic locking. Hãy giữ aggregate nhỏ nhất có thể mà vẫn bảo vệ được bất biến thực sự cần nhất quán tức thì.",
      "Câu hỏi then chốt khi thiết kế: bất biến này có thực sự cần đúng ngay trong cùng transaction không, hay có thể đúng sau vài giây? 'Không bán vượt tồn kho' nghe như cần tức thì, nhưng nhiều sàn chấp nhận nhất quán cuối cùng kèm cơ chế bù trừ (hủy đơn, xin lỗi) để có thể scale. Đây là quyết định nghiệp vụ, cần trao đổi với người làm nghiệp vụ.",
    ],
    example: String.raw`public class Order {            // aggregate root
  private final OrderId id;
  private final CustomerId customerId;   // tham chiếu aggregate khác bằng id
  private final List<OrderLine> lines = new ArrayList<>();
  private OrderStatus status = OrderStatus.DRAFT;

  public void addLine(ProductId product, int qty, Money price) {
    if (status != OrderStatus.DRAFT) throw new IllegalStateException("Đơn đã chốt");
    if (qty <= 0) throw new IllegalArgumentException("Số lượng phải dương");
    lines.add(new OrderLine(product, qty, price));
  }

  public OrderPlaced place() {           // trả về domain event
    if (lines.isEmpty()) throw new IllegalStateException("Đơn trống");
    status = OrderStatus.PLACED;
    return new OrderPlaced(id, customerId, total());
  }
}`,
    followUps: [
      {
        question: "Vì sao không nên sửa hai aggregate trong cùng một transaction?",
        answer: "Nó làm tăng tranh chấp khóa, gắn chặt hai aggregate với nhau, và không còn khả thi khi chúng nằm ở hai service hay hai database khác nhau. Nếu bạn liên tục cần sửa hai aggregate cùng lúc để giữ bất biến, có thể ranh giới aggregate đang sai.",
      },
      {
        question: "Optimistic locking áp dụng ở mức nào với aggregate?",
        answer: "Ở mức aggregate root: mỗi aggregate có một version, mọi thay đổi bên trong (kể cả thêm OrderLine) đều tăng version của root. Như vậy hai thay đổi đồng thời trên cùng aggregate được phát hiện, kể cả khi chúng sửa các phần khác nhau.",
      },
      {
        question: "Đọc dữ liệu để hiển thị (màn hình danh sách đơn kèm tên khách hàng) có phải đi qua aggregate không?",
        answer: "Không cần. Aggregate phục vụ việc ghi và bảo vệ bất biến. Đọc để hiển thị có thể truy vấn thẳng qua SQL hay một read model được tối ưu, tránh tải cả aggregate chỉ để lấy vài field.",
      },
    ],
  },
  {
    id: "microservices-middle-04",
    level: "middle",
    section: "DDD chiến thuật",
    topics: ["entity", "value-object", "anemic-domain-model"],
    question: "Entity và value object khác nhau thế nào? 'Anemic domain model' là gì, và khi nào model giàu hành vi (rich domain model) thực sự đáng giá?",
    answer: "Entity có danh tính tồn tại qua thời gian (một Order vẫn là nó dù đổi trạng thái), so sánh theo id. Value object không có danh tính, được định nghĩa hoàn toàn bằng giá trị (Money, Address, DateRange), bất biến, so sánh theo giá trị, tự kiểm tra tính hợp lệ khi tạo. Anemic model là entity chỉ có getter và setter, còn mọi logic nằm trong các service bên ngoài. Rich model đặt hành vi và bất biến vào chính đối tượng, đáng giá khi nghiệp vụ phức tạp.",
    explanation: [
      "Value object loại bỏ cả một lớp bug: Money gồm amount và currency, nên không thể cộng VND với USD do nhầm, và không thể có số tiền với 3 chữ số thập phân sai quy tắc. Email được validate một lần khi tạo, nên mọi nơi nhận Email đều biết nó hợp lệ, không phải kiểm tra lại String ở khắp nơi.",
      "Anemic model không sai với CRUD đơn giản. Vấn đề là khi quy tắc phức tạp: logic 'đơn hàng được hủy khi nào' nằm rải rác trong OrderService, AdminController, một job nền và một consumer, mỗi chỗ một phiên bản hơi khác nhau. Rich model gom quy tắc đó vào order.cancel(), nên mọi đường vào đều tuân theo cùng một quy tắc.",
      "Dấu hiệu nên chuyển sang rich model: các service có nhiều if kiểm tra trạng thái của entity trước khi set, cùng một kiểm tra lặp lại ở nhiều nơi, bug do có đường code bỏ qua kiểm tra. Kỹ thuật: bỏ setter công khai, thêm method mang tên nghiệp vụ, và dùng value object cho các khái niệm có quy tắc.",
    ],
    followUps: [
      {
        question: "Lưu value object vào database thế nào?",
        answer: "Thường nhúng thành các cột trong bảng của entity sở hữu nó (@Embeddable trong JPA, hai cột amount và currency), hoặc lưu dạng JSON với cấu trúc phức tạp. Value object không có bảng riêng với id riêng, vì nó không có danh tính.",
      },
      {
        question: "Domain model giàu hành vi có làm khó việc dùng ORM không?",
        answer: "Có một chút: ORM thích constructor không tham số và setter. Có thể dùng constructor protected cho ORM, truy cập field trực tiếp, hoặc tách model persistence riêng rồi ánh xạ sang domain model. Cái giá của việc ánh xạ chỉ đáng trả ở core domain phức tạp.",
      },
      {
        question: "Primitive obsession là gì?",
        answer: "Dùng kiểu nguyên thủy (String, long, BigDecimal) cho mọi khái niệm nghiệp vụ, khiến dễ truyền nhầm tham số (customerId vào chỗ orderId) và validate lặp lại khắp nơi. Kiểu riêng như CustomerId hay Email làm compiler bắt được lỗi và gom quy tắc về một chỗ.",
      },
    ],
  },
  {
    id: "microservices-middle-05",
    level: "middle",
    section: "DDD chiến thuật",
    topics: ["domain-events", "integration-events"],
    question: "Domain event và integration event khác nhau thế nào? Vì sao không nên publish thẳng domain event nội bộ ra ngoài cho các service khác?",
    answer: "Domain event là sự kiện bên trong một bounded context, dùng model nội bộ, để các phần trong cùng context phản ứng (thường xử lý trong cùng process, có thể cùng transaction). Integration event là hợp đồng công khai cho các context khác: schema ổn định, có version, chỉ chứa thông tin cần chia sẻ, phát qua message broker một cách đáng tin cậy (outbox). Publish nguyên domain event ra ngoài khiến model nội bộ trở thành API công khai và không thể refactor tự do.",
    explanation: [
      "Ví dụ: OrderLineAdded là domain event nội bộ hữu ích (cập nhật tạm tính, kiểm tra hạn mức), nhưng các service khác không cần biết. OrderPlaced với tổng tiền, khách hàng, danh sách sản phẩm là integration event mà kho, thanh toán, email cần.",
      "Integration event là một published language: tên field, kiểu dữ liệu, ý nghĩa phải được giữ tương thích ngược vì consumer deploy độc lập. Đổi tên một field trong entity không được phép làm vỡ consumer. Lớp dịch từ domain event sang integration event chính là nơi giữ ổn định đó.",
      "Về kỹ thuật: domain event thường được thu thập trong aggregate và phát sau khi lưu (Spring ApplicationEventPublisher, MediatR). Integration event được ghi vào bảng outbox trong cùng transaction rồi relay lên Kafka. Đừng gửi lên broker ngay trong code nghiệp vụ trước khi transaction commit.",
    ],
    followUps: [
      {
        question: "Domain event nên được xử lý đồng bộ hay bất đồng bộ?",
        answer: "Phụ thuộc yêu cầu nhất quán: phản ứng cần nhất quán tức thì trong cùng aggregate hay cùng context nhỏ thì đồng bộ trong transaction. Phản ứng có thể trễ (gửi email, cập nhật read model) thì bất đồng bộ sau khi commit, để lỗi của phần phụ không làm hỏng thao tác chính.",
      },
      {
        question: "Integration event nên chứa bao nhiêu dữ liệu?",
        answer: "Đủ để phần lớn consumer không phải gọi lại service gốc ngay lập tức, nhưng không lộ dữ liệu nội bộ hay nhạy cảm không cần thiết. Event chỉ có id buộc mọi consumer gọi lại API (tạo tải và phụ thuộc đồng bộ). Event chứa toàn bộ entity làm lộ model nội bộ và tăng rủi ro.",
      },
      {
        question: "Đặt tên event thế nào cho đúng?",
        answer: "Dạng quá khứ, theo ngôn ngữ nghiệp vụ, mô tả điều đã xảy ra (PaymentCaptured, ShipmentDispatched), không phải lệnh (CapturePayment) hay thao tác kỹ thuật (OrderUpdated). OrderUpdated buộc consumer phải tự đoán chuyện gì đã thay đổi.",
      },
    ],
  },
  {
    id: "microservices-middle-06",
    level: "middle",
    section: "DDD chiến thuật",
    topics: ["hexagonal-architecture", "clean-architecture", "layering"],
    question: "Kiến trúc hexagonal (ports and adapters) hay clean architecture tổ chức code thế nào? Phân biệt application service, domain service và infrastructure, và chiều phụ thuộc giữa chúng.",
    answer: "Domain (entity, value object, domain service) nằm ở trung tâm, không phụ thuộc framework hay hạ tầng. Application service điều phối một use case: tải aggregate qua repository, gọi hành vi domain, lưu lại, phát event, quản lý transaction. Infrastructure là các adapter (controller HTTP, repository JPA, client Kafka) implement các port (interface) do bên trong định nghĩa. Phụ thuộc luôn hướng vào trong: domain không biết gì về HTTP hay SQL.",
    explanation: [
      "Domain service chứa logic nghiệp vụ không thuộc tự nhiên về một entity nào, thường liên quan nhiều aggregate (tính phí vận chuyển dựa trên đơn hàng và chính sách vùng). Application service không chứa quy tắc nghiệp vụ, chỉ điều phối. Nếu thấy if nghiệp vụ trong application service, đó là dấu hiệu logic đang rò ra khỏi domain.",
      "Lợi ích thực tế: test domain bằng unit test thuần, không cần DB hay Spring. Có thể thay adapter (REST sang gRPC, Postgres sang DynamoDB) mà không chạm domain. Logic không bị trói vào framework. Cái giá là thêm interface và ánh xạ giữa các lớp.",
      "Không nên áp dụng cứng nhắc cho mọi service: một service CRUD nhỏ với bốn lớp, mỗi lớp một bộ DTO và mapper, chỉ thêm nghi thức. Hãy áp dụng mức độ theo độ phức tạp của nghiệp vụ, và giữ nguyên tắc cốt lõi là logic nghiệp vụ không phụ thuộc vào hạ tầng.",
    ],
    example: String.raw`// Port (do domain/application định nghĩa)
public interface PaymentGateway {
  PaymentResult charge(CustomerId customer, Money amount, IdempotencyKey key);
}
// Application service điều phối use case
@Transactional
public void placeOrder(PlaceOrderCommand cmd) {
  Order order = orders.get(cmd.orderId());
  OrderPlaced event = order.place();          // quy tắc nằm trong domain
  orders.save(order);
  outbox.append(OrderPlacedV1.from(event));   // integration event
}
// Adapter (infrastructure) implement port
class StripePaymentGateway implements PaymentGateway { /* ... */ }`,
    followUps: [
      {
        question: "Transaction nên được mở ở lớp nào?",
        answer: "Ở application service, vì nó biết ranh giới của một use case. Domain không nên biết về transaction. Controller cũng không nên mở transaction, vì như vậy transaction bao trùm cả việc serialize response và các bước không cần thiết.",
      },
      {
        question: "Repository có nên trả về entity của ORM trực tiếp cho domain không?",
        answer: "Trong thực tế phổ biến nhất là dùng chính entity JPA làm domain model với một số thỏa hiệp, vì đơn giản hơn. Tách hẳn model persistence và domain model chỉ đáng khi domain phức tạp hoặc khi cấu trúc lưu trữ khác nhiều so với model nghiệp vụ.",
      },
      {
        question: "Có thể kiểm tra quy tắc phụ thuộc giữa các lớp một cách tự động không?",
        answer: "Có: ArchUnit (Java), go-arch-lint hay depguard (Go), dependency-cruiser (JavaScript) cho phép viết test kiến trúc như 'package domain không được import package infrastructure'. Chạy trong CI để kiến trúc không bị xói mòn dần theo thời gian.",
      },
    ],
  },
  {
    id: "microservices-senior-02",
    level: "senior",
    section: "DDD chiến thuật",
    topics: ["cross-aggregate-rules", "eventual-consistency", "uniqueness"],
    question: "Những quy tắc nghiệp vụ trải qua nhiều aggregate (ví dụ email phải duy nhất trong toàn hệ thống, tổng hạn mức của các khoản vay không vượt giới hạn khách hàng) nên được thực thi ở đâu và bằng cơ chế gì?",
    answer: "Có ba cách. (1) Thiết kế lại aggregate để quy tắc nằm gọn trong một aggregate. (2) Dùng ràng buộc của hạ tầng: unique index cho tính duy nhất, hay một aggregate trung gian đại diện cho tài nguyên chung (CreditLimit) để khóa. (3) Chấp nhận nhất quán cuối cùng: kiểm tra trước (có thể sai trong race condition), phát hiện vi phạm sau qua event hay job, rồi bù trừ. Chọn theo chi phí khi quy tắc bị vi phạm tạm thời.",
    explanation: [
      "Tính duy nhất của email không thể được bảo đảm bởi aggregate User, vì mỗi User chỉ biết về chính nó. Kiểm tra 'đã tồn tại chưa' rồi mới tạo có race condition. Unique constraint trong DB là cách đơn giản và đúng nhất. Nếu dữ liệu phân tán, dùng một bảng 'đặt chỗ' email có unique constraint, và tạo bản ghi đặt chỗ trước khi tạo user.",
      "Hạn mức tín dụng: thay vì khóa mọi khoản vay của khách hàng, tạo aggregate CreditLine giữ hạn mức và số đã dùng. Mỗi khoản vay mới phải gọi creditLine.reserve(amount) và chỉ aggregate này bị khóa. Đó là ví dụ của việc vật chất hóa một bất biến thành một aggregate riêng.",
      "Nhất quán cuối cùng hợp với quy tắc mà vi phạm ngắn hạn chấp nhận được và có cách sửa: đặt phòng trùng thì liên hệ khách và đổi phòng, bán vượt tồn kho thì hủy đơn và hoàn tiền. Phải hỏi người làm nghiệp vụ 'chuyện gì xảy ra nếu quy tắc bị vi phạm trong vài giây', vì câu trả lời thường linh hoạt hơn kỹ sư nghĩ.",
    ],
    followUps: [
      {
        question: "Domain service có giải quyết được quy tắc nhiều aggregate không?",
        answer: "Domain service đặt logic kiểm tra ở một nơi hợp lý, nhưng không tự tạo ra tính nguyên tử. Nếu nó đọc nhiều aggregate rồi quyết định, vẫn có race condition giữa lúc đọc và lúc ghi, trừ khi có cơ chế khóa hay ràng buộc ở tầng dưới.",
      },
      {
        question: "Kiểm tra tính duy nhất khi dữ liệu nằm ở nhiều service khác nhau thì sao?",
        answer: "Chỉ định một service sở hữu tính duy nhất đó (ví dụ identity service sở hữu email) và để nó thực thi bằng ràng buộc cục bộ. Các service khác hỏi hoặc đặt chỗ qua nó. Tránh để nhiều service cùng 'kiểm tra' một quy tắc trên dữ liệu không thuộc về chúng.",
      },
      {
        question: "Làm sao phát hiện vi phạm bất biến khi chấp nhận nhất quán cuối cùng?",
        answer: "Job đối soát định kỳ hay consumer lắng nghe event để kiểm tra bất biến trên dữ liệu tổng hợp, kèm metric và cảnh báo khi số vi phạm vượt ngưỡng, và quy trình bù trừ tự động hoặc thủ công có ghi nhận rõ ràng.",
      },
    ],
  },

  // ---------- 3. Tách hệ thống thành service ----------
  {
    id: "microservices-middle-07",
    level: "middle",
    section: "Tách hệ thống thành service",
    topics: ["modular-monolith", "module-boundaries"],
    question: "Thiết kế một modular monolith như thế nào để vừa phát triển nhanh như monolith, vừa sẵn sàng tách thành service khi cần?",
    answer: "Chia theo bounded context thành các module có API công khai rõ ràng (interface hay facade), ẩn mọi thứ còn lại. Mỗi module sở hữu dữ liệu riêng (schema hay nhóm bảng riêng, không JOIN chéo), giao tiếp qua API của module hay event nội bộ thay vì gọi thẳng vào class bên trong, và có kiểm tra tự động ngăn vi phạm ranh giới. Khi cần tách, module đã có sẵn ranh giới nên chỉ phải thay lời gọi trong process bằng lời gọi mạng.",
    explanation: [
      "Phần khó nhất khi tách service luôn là dữ liệu: các bảng bị JOIN chéo và transaction trải nhiều module. Vì vậy ngay trong monolith, mỗi module nên có schema riêng trong cùng database, và chỉ đọc dữ liệu của module khác qua API của nó. Transaction xuyên module chỉ được phép một cách có ý thức và có ghi chú.",
      "Giao tiếp giữa module: lời gọi đồng bộ qua interface công khai cho truy vấn, và event nội bộ (in-process event bus, hay bảng outbox nội bộ) cho phản ứng không cần ngay. Khi tách service, event nội bộ chuyển sang Kafka mà logic của consumer gần như giữ nguyên.",
      "Thực thi ranh giới bằng công cụ: Spring Modulith, ArchUnit, Java module system, package internal của Go, hay build riêng cho từng module (Gradle subproject). Không có kiểm tra tự động thì ranh giới sẽ bị xói mòn chỉ sau vài tháng áp lực deadline.",
    ],
    followUps: [
      {
        question: "Khi nào nên thực sự tách một module thành service riêng?",
        answer: "Khi có lý do cụ thể: yêu cầu scale hay tài nguyên rất khác (xử lý ảnh, ML), chu kỳ release hay team độc lập bị chặn bởi việc deploy chung, cần cô lập lỗi hay bảo mật (thanh toán), hay dùng công nghệ khác. 'Microservice thì hiện đại hơn' không phải lý do.",
      },
      {
        question: "Module A cần dữ liệu của module B trong một truy vấn danh sách lớn thì sao?",
        answer: "Gọi API của B theo lô (lấy nhiều id cùng lúc) thay vì JOIN, hoặc A giữ một bản sao chỉ đọc của dữ liệu cần thiết được cập nhật qua event của B. Trong monolith có thể tạm chấp nhận view chỉ đọc do B công bố, coi đó là một phần API của B.",
      },
      {
        question: "Deploy một modular monolith có hạn chế gì so với microservices?",
        answer: "Mọi module deploy cùng nhau, nên một lỗi ở module này có thể chặn release của module khác, và không scale riêng từng module được. Có thể giảm nhẹ bằng feature flag, test tốt, và chạy cùng một artifact với các vai trò khác nhau (instance chỉ chạy worker cho module nặng).",
      },
    ],
  },
  {
    id: "microservices-middle-08",
    level: "middle",
    section: "Tách hệ thống thành service",
    topics: ["service-granularity", "nanoservices", "cohesion"],
    question: "Một microservice nên lớn cỡ nào? Những tiêu chí nào giúp quyết định gộp hay tách service, và 'nanoservice' gây ra vấn đề gì?",
    answer: "Không có kích thước đúng theo số dòng code. Tiêu chí tốt: bao trọn một khả năng nghiệp vụ hay bounded context, có thể thay đổi và deploy độc lập trong phần lớn trường hợp, sở hữu dữ liệu riêng, và một team có thể sở hữu trọn vẹn. Nanoservice (service quá nhỏ, một service cho mỗi entity hay mỗi hàm) khiến mỗi tính năng cần nhiều lời gọi mạng, nhiều deploy phối hợp, nhiều điểm lỗi, và chi phí vận hành tăng vọt.",
    explanation: [
      "Dấu hiệu service quá nhỏ: hai service luôn thay đổi và deploy cùng nhau, gọi qua lại nhiều lần trong một request, chia sẻ dữ liệu liên tục, hay một service không có logic nào ngoài CRUD cho service khác gọi. Khi đó hãy gộp lại.",
      "Dấu hiệu service quá lớn: nhiều team cùng sửa và tranh nhau lịch deploy, các phần có yêu cầu scale hay tính sẵn sàng khác hẳn nhau, thời gian build và test kéo dài, hay một lỗi ở phần phụ làm sập phần chính.",
      "Mỗi service có chi phí cố định: pipeline CI/CD, giám sát, cảnh báo, on-call, cập nhật dependency, bảo mật. Tỉ lệ service trên kỹ sư quá cao (nhiều hơn 1 service mỗi người) là dấu hiệu chi phí vận hành đang ăn mòn thời gian làm sản phẩm.",
    ],
    followUps: [
      {
        question: "Gộp lại các service đã tách quá nhỏ có phải là thất bại không?",
        answer: "Không, đó là điều chỉnh dựa trên hiểu biết mới về nghiệp vụ và chi phí thực tế. Nhiều công ty lớn đã gộp lại các service để giảm độ phức tạp. Quan trọng là quyết định dựa trên dữ liệu: tần suất thay đổi cùng nhau, chi phí vận hành, sự cố.",
      },
      {
        question: "Phân tích tần suất thay đổi cùng nhau (change coupling) bằng cách nào?",
        answer: "Phân tích lịch sử git: những file hay thư mục thường được sửa trong cùng commit hay cùng PR có coupling cao. Công cụ như CodeScene hay script đơn giản trên git log giúp phát hiện các module nên ở cùng nhau, hay các service đang bị gắn chặt.",
      },
      {
        question: "Team nhỏ 5 người có nên dùng microservices không?",
        answer: "Thường là không. Lợi ích chính của microservices là cho nhiều team làm việc độc lập, mà 5 người là một team. Chi phí vận hành nhiều service sẽ chiếm phần lớn thời gian. Modular monolith hay vài service theo nhu cầu kỹ thuật rõ ràng là lựa chọn hợp lý hơn.",
      },
    ],
  },
  {
    id: "microservices-senior-03",
    level: "senior",
    section: "Tách hệ thống thành service",
    topics: ["database-per-service", "data-ownership", "cross-service-queries"],
    question: "Vì sao mỗi service nên sở hữu database riêng? Khi đó làm sao trả lời các truy vấn cần dữ liệu của nhiều service (báo cáo, màn hình tổng hợp, tìm kiếm)?",
    answer: "Database dùng chung tạo coupling ẩn mạnh nhất: đổi schema là phá service khác, không biết ai đang đọc gì, và một query nặng của service này làm chậm service kia. Mỗi service sở hữu dữ liệu và chỉ chia sẻ qua API hay event. Truy vấn tổng hợp được giải bằng API composition (gọi nhiều service rồi ghép), read model được dựng từ event (CQRS), hay một kho dữ liệu phân tích riêng (data warehouse qua CDC) cho báo cáo.",
    explanation: [
      "'Database riêng' không nhất thiết là một server riêng: có thể là schema riêng trên cùng cluster, với quyền truy cập chỉ cho service sở hữu. Điều quan trọng là ranh giới sở hữu và quyền truy cập, không phải số lượng instance.",
      "API composition đơn giản nhưng có giới hạn: latency bằng lời gọi chậm nhất, tính sẵn sàng giảm theo số service, và không lọc, sắp xếp, phân trang được trên dữ liệu ghép từ nhiều nguồn. Chỉ hợp với trang chi tiết lấy theo id.",
      "Read model chuyên dụng: một service (hay một search index) lắng nghe event từ nhiều service và dựng bảng phi chuẩn hóa phục vụ đúng màn hình đó (danh sách đơn có tên khách, trạng thái giao hàng). Truy vấn nhanh, lọc và phân trang được, đổi lại là nhất quán cuối cùng và phải có cách dựng lại khi cần.",
      "Báo cáo và phân tích không nên chạy trên database vận hành của các service. Đưa dữ liệu qua CDC vào data warehouse hay lakehouse, nơi có thể JOIN tự do mà không ảnh hưởng hệ thống chính.",
    ],
    followUps: [
      {
        question: "Đang có một database dùng chung với nhiều service, làm sao tách dần?",
        answer: "Xác định chủ sở hữu cho từng bảng, chặn quyền ghi của các service không sở hữu trước, chuyển các truy cập đọc sang API hay view chỉ đọc mà chủ sở hữu công bố, rồi tách schema. Theo dõi truy vấn theo user DB để biết ai còn đang đọc bảng nào trước khi cắt.",
      },
      {
        question: "Read model dựng từ event bị lệch thì xử lý thế nào?",
        answer: "Thiết kế để dựng lại được: đọc lại event từ đầu (nếu retention đủ hay có topic compacted) hay snapshot dữ liệu từ service nguồn kết hợp với event từ thời điểm đó. Kèm job đối soát định kỳ so sánh mẫu dữ liệu để phát hiện lệch sớm.",
      },
      {
        question: "Khi nào chấp nhận một service đọc trực tiếp database của service khác?",
        answer: "Hầu như không nên với hệ thống vận hành. Ngoại lệ có kiểm soát: một view chỉ đọc mà service sở hữu công bố và cam kết giữ ổn định như một API, hay các pipeline CDC chính thức vào kho phân tích.",
      },
    ],
  },
  {
    id: "microservices-senior-04",
    level: "senior",
    section: "Tách hệ thống thành service",
    topics: ["strangler-fig", "migration", "legacy"],
    question: "Trình bày chiến lược tách một chức năng ra khỏi monolith đang chạy production theo kiểu strangler fig, gồm cả việc chuyển traffic và chuyển dữ liệu mà không downtime.",
    answer: "Đặt một lớp định tuyến (proxy, gateway) trước monolith. Xây service mới cho một chức năng có ranh giới rõ. Chuyển dần traffic sang service mới theo từng endpoint và từng nhóm người dùng (có thể chạy song song để so sánh kết quả). Dữ liệu được đồng bộ trong giai đoạn chuyển tiếp (CDC hay ghi kép có kiểm soát) cho tới khi service mới trở thành nguồn sự thật. Cuối cùng gỡ code cũ trong monolith. Mỗi bước đều quay lui được.",
    explanation: [
      "Chọn chức năng tách đầu tiên: có ranh giới tương đối rõ, ít phụ thuộc ngược vào phần còn lại, có giá trị khi tách (thay đổi nhiều, hay cần scale riêng), nhưng không phải phần rủi ro cao nhất. Đây là bài học về quy trình, không phải nơi để mạo hiểm.",
      "Branch by abstraction bên trong monolith: tạo interface cho chức năng, chuyển mọi lời gọi qua interface, rồi thêm implementation gọi sang service mới, bật bằng feature flag theo tỉ lệ. Shadow traffic (gửi request song song tới cả hai, chỉ dùng kết quả của hệ thống cũ, so sánh khác biệt) giúp tìm lỗi trước khi chuyển hẳn.",
      "Dữ liệu là phần khó nhất. Giai đoạn 1: monolith vẫn là nguồn sự thật, service mới nhận bản sao qua CDC và chỉ phục vụ đọc. Giai đoạn 2: chuyển quyền ghi sang service mới, đồng bộ ngược về monolith cho các phần cũ vẫn đọc dữ liệu đó. Giai đoạn 3: gỡ các phụ thuộc còn lại rồi xóa bảng cũ. Có job đối soát trong suốt quá trình.",
      "Thất bại phổ biến: tách xong service nhưng không bao giờ xóa code cũ, nên hệ thống có hai bản logic song song mãi mãi. Hãy đặt tiêu chí hoàn thành rõ ràng (code cũ đã xóa, đồng bộ ngược đã tắt) ngay từ đầu.",
    ],
    followUps: [
      {
        question: "Ghi kép (dual write) từ monolith sang service mới có rủi ro gì?",
        answer: "Hai lần ghi không nguyên tử: một bên thành công, bên kia lỗi là dữ liệu lệch. CDC từ log của DB hay outbox an toàn hơn vì dựa trên dữ liệu đã commit. Nếu buộc phải ghi kép, cần job đối soát và cơ chế sửa lệch.",
      },
      {
        question: "Làm sao so sánh kết quả giữa hệ thống cũ và mới khi chạy song song?",
        answer: "Gửi cùng request tới cả hai (thường bất đồng bộ cho hệ thống mới), chuẩn hóa response (bỏ timestamp, id sinh ngẫu nhiên), ghi khác biệt vào log hay metric theo loại, và phân tích cho tới khi tỉ lệ khác biệt chấp nhận được. Công cụ như GitHub Scientist áp dụng mô hình này.",
      },
      {
        question: "Khi nào nên viết lại toàn bộ (big bang rewrite) thay vì strangler fig?",
        answer: "Hiếm khi. Viết lại toàn bộ thường kéo dài hơn dự kiến nhiều lần, trong khi hệ thống cũ vẫn phải được phát triển tiếp, và rủi ro dồn hết vào một ngày chuyển đổi. Chỉ cân nhắc khi hệ thống nhỏ, hiểu rõ hoàn toàn, hay công nghệ cũ thực sự không thể tiếp tục vận hành.",
      },
    ],
  },
  {
    id: "microservices-senior-05",
    level: "senior",
    section: "Tách hệ thống thành service",
    topics: ["distributed-monolith", "coupling", "anti-patterns"],
    question: "'Distributed monolith' là gì? Nêu các triệu chứng cụ thể và cách gỡ dần một hệ thống đã rơi vào tình trạng đó.",
    answer: "Là hệ thống được tách thành nhiều service nhưng vẫn gắn chặt như một khối: phải deploy nhiều service cùng lúc theo đúng thứ tự, một request đi qua chuỗi dài lời gọi đồng bộ, các service dùng chung database hay thư viện chứa model nghiệp vụ, và một service chết kéo theo cả hệ thống. Nó mang mọi chi phí của hệ phân tán mà không có lợi ích độc lập. Gỡ bằng cách gộp các service luôn đi cùng nhau, thay lời gọi đồng bộ bằng event ở những chỗ không cần kết quả ngay, tách dữ liệu, và giữ hợp đồng API tương thích ngược.",
    explanation: [
      "Triệu chứng đo được: số lần deploy cần phối hợp nhiều service mỗi tháng, độ sâu trung bình của chuỗi lời gọi trong một request (xem qua tracing), số service bị ảnh hưởng khi một service lỗi, và thư viện dùng chung phải nâng phiên bản đồng loạt.",
      "Thư viện dùng chung chứa model nghiệp vụ (common-domain.jar với class Order dùng ở mọi service) là nguồn coupling ẩn: đổi một field là mọi service phải build lại và deploy. Mỗi service nên có model riêng cho những gì nó cần, và chỉ chia sẻ hợp đồng (schema API hay event).",
      "Lộ trình gỡ: đo và chọn nơi đau nhất. Gộp các cặp service luôn deploy cùng nhau. Với chuỗi gọi đồng bộ, hỏi 'bước này có cần kết quả ngay không', nếu không thì chuyển sang event. Thêm versioning và contract test để service deploy độc lập. Đây là quá trình kéo dài nhiều quý, cần đo tiến độ bằng các chỉ số kể trên.",
    ],
    followUps: [
      {
        question: "Lock-step deployment (phải deploy theo thứ tự) xuất phát từ đâu và sửa thế nào?",
        answer: "Thường do thay đổi API không tương thích ngược (đổi field, đổi ý nghĩa). Sửa bằng quy trình expand-contract cho API: thêm mới song song, consumer chuyển dần, rồi mới gỡ cái cũ, cùng với contract test chặn thay đổi phá vỡ trong CI.",
      },
      {
        question: "Vì sao chuỗi gọi đồng bộ dài làm giảm tính sẵn sàng?",
        answer: "Tính sẵn sàng của chuỗi là tích tính sẵn sàng các thành phần, và latency là tổng các bước. 6 service mỗi cái 99,9% thì cả chuỗi chỉ khoảng 99,4%, và một service chậm làm cả request chậm.",
      },
      {
        question: "Thư viện dùng chung nào thì chấp nhận được?",
        answer: "Thư viện hạ tầng không chứa logic nghiệp vụ (logging, tracing, client HTTP chuẩn, xác thực), được version rõ ràng và cho phép các service nâng cấp theo nhịp riêng. Thư viện chứa model hay quy tắc nghiệp vụ của một context khác thì nên tránh.",
      },
    ],
  },

  // ---------- 4. Giao tiếp giữa các service ----------
  {
    id: "microservices-middle-09",
    level: "middle",
    section: "Giao tiếp giữa các service",
    topics: ["sync-vs-async", "rest", "grpc", "events", "temporal-coupling"],
    question: "Giữa các service nên giao tiếp đồng bộ (REST, gRPC) hay bất đồng bộ (event, message)? Phân tích coupling về thời gian (temporal coupling) và cách chọn cho từng tình huống.",
    answer: "Đồng bộ khi người gọi cần kết quả ngay để tiếp tục (kiểm tra tồn kho trước khi đặt hàng, lấy dữ liệu để hiển thị): đơn giản, dễ debug, nhưng tạo temporal coupling, tức bên được gọi phải sống và nhanh đúng lúc đó. Bất đồng bộ khi bên gửi chỉ thông báo một việc đã xảy ra và không cần chờ phản hồi (gửi email, cập nhật thống kê, kích hoạt quy trình ở service khác): tách rời về thời gian, chịu lỗi tốt hơn, nhưng nhất quán cuối cùng và khó theo dõi luồng hơn.",
    explanation: [
      "Temporal coupling: nếu checkout gọi đồng bộ tới email, loyalty, analytics và recommendation, thì checkout chỉ sẵn sàng khi cả năm service sẵn sàng. Chuyển các bước không quan trọng sang event 'OrderPlaced' giúp checkout chỉ phụ thuộc vào những gì thực sự cần (thanh toán, tồn kho).",
      "Command và event: command là yêu cầu một service cụ thể làm gì đó ('trừ tồn kho'), có thể đi qua queue nhưng vẫn có một đích. Event là thông báo điều đã xảy ra, ai quan tâm thì nghe. Phân biệt rõ giúp tránh dùng event để giả làm lời gọi đồng bộ (gửi event rồi ngồi chờ event phản hồi).",
      "REST và gRPC cho đồng bộ: REST phổ biến, dễ debug, hợp với API công khai. gRPC có hợp đồng chặt (protobuf), hiệu năng tốt, streaming, deadline có sẵn, hợp với giao tiếp nội bộ nhiều lời gọi. Dù dùng gì, lời gọi đồng bộ luôn cần timeout, retry có giới hạn, và circuit breaker.",
    ],
    followUps: [
      {
        question: "Request-reply qua message queue khác gì gọi đồng bộ qua HTTP?",
        answer: "Vẫn là chờ phản hồi, nhưng request được lưu trong queue nên chịu được việc bên xử lý tạm thời chết, và có thể cân bằng tải tự nhiên. Đổi lại là phức tạp hơn (correlation id, reply queue, timeout). Chỉ đáng khi cần độ bền của request hay xử lý lâu.",
      },
      {
        question: "Khi giao tiếp bất đồng bộ, người dùng biết kết quả bằng cách nào?",
        answer: "API trả 202 Accepted kèm id của tác vụ, client poll endpoint trạng thái hay nhận thông báo qua WebSocket, SSE, webhook, email. UI cần thiết kế trạng thái 'đang xử lý' rõ ràng.",
      },
      {
        question: "Fan-out nhiều lời gọi đồng bộ song song có ổn không?",
        answer: "Song song giảm latency so với tuần tự, nhưng tail latency tăng theo số lời gọi (phải chờ cái chậm nhất), và mọi lời gọi đều là một điểm lỗi. Cần deadline chung, fallback cho phần không bắt buộc, và cân nhắc dữ liệu nào có thể lấy trước hay cache.",
      },
    ],
  },
  {
    id: "microservices-middle-10",
    level: "middle",
    section: "Giao tiếp giữa các service",
    topics: ["api-gateway", "bff", "edge"],
    question: "API gateway và backend-for-frontend (BFF) đảm nhận những trách nhiệm gì? Những gì không nên đặt vào gateway?",
    answer: "API gateway là điểm vào chung: định tuyến, kết thúc TLS, xác thực token, rate limit, giới hạn kích thước, CORS, logging và tracing ở biên. BFF là một backend riêng cho từng loại client (web, mobile), ghép dữ liệu từ nhiều service thành đúng hình dạng mà client cần. Không nên đặt logic nghiệp vụ, quy tắc phân quyền chi tiết theo tài nguyên, hay biến đổi dữ liệu phức tạp vào gateway dùng chung, vì nó sẽ thành một monolith mới mà mọi team phải chờ nhau để sửa.",
    explanation: [
      "Gateway nên mỏng và chung: các mối quan tâm cắt ngang (cross-cutting) áp dụng cho mọi service một cách đồng nhất. Mỗi lần một team cần sửa cấu hình gateway vì logic riêng của họ là dấu hiệu gateway đang ôm quá nhiều.",
      "BFF giải quyết vấn đề mỗi client cần dữ liệu khác nhau: app mobile cần payload nhỏ và ít round-trip qua mạng di động, web cần dữ liệu phong phú hơn. BFF do team frontend tương ứng sở hữu, nên họ thay đổi được mà không cần chờ team backend. Đánh đổi là có thêm service cần vận hành và có thể trùng lặp logic giữa các BFF.",
      "Xác thực ở gateway (kiểm tra token hợp lệ) không thay thế phân quyền ở service. Service vẫn phải kiểm tra người dùng có quyền với tài nguyên cụ thể, vì gateway không biết đơn hàng 123 thuộc về ai.",
    ],
    followUps: [
      {
        question: "Gateway có phải là single point of failure không?",
        answer: "Có thể, nên phải chạy nhiều instance phía sau load balancer, không giữ trạng thái, và có giới hạn tài nguyên cùng timeout chặt cho từng route. Một route chậm không được phép chiếm hết kết nối của gateway (bulkhead theo route).",
      },
      {
        question: "BFF khác GraphQL gateway thế nào?",
        answer: "BFF là code tùy biến cho từng client, ghép dữ liệu theo đúng màn hình. GraphQL cho client tự chọn dữ liệu qua một schema chung, giảm nhu cầu viết endpoint mới cho mỗi màn hình. Có thể kết hợp: mỗi BFF cung cấp một GraphQL API cho client của nó.",
      },
      {
        question: "Rate limit nên đặt ở gateway hay ở service?",
        answer: "Cả hai với vai trò khác nhau: gateway chặn lạm dụng thô theo client hay IP và bảo vệ toàn hệ thống, còn service giới hạn theo tài nguyên đắt đỏ hay quy tắc nghiệp vụ (số lần xuất báo cáo mỗi giờ) mà chỉ service mới hiểu.",
      },
    ],
  },
  {
    id: "microservices-middle-11",
    level: "middle",
    section: "Giao tiếp giữa các service",
    topics: ["service-discovery", "client-side-load-balancing", "dns"],
    question: "Service discovery hoạt động thế nào trong môi trường container nơi địa chỉ IP thay đổi liên tục? So sánh server-side và client-side load balancing.",
    answer: "Một registry theo dõi các instance đang sống: Kubernetes dùng Service với DNS và endpoint do control plane cập nhật, các hệ thống khác dùng Consul hay Eureka. Server-side: client gọi một địa chỉ ổn định (VIP, load balancer), thành phần trung gian chọn instance, nên client đơn giản. Client-side: client lấy danh sách instance và tự chọn, nên bớt một bước nhảy mạng và áp dụng được thuật toán thông minh (theo latency, theo vùng), nhưng logic phải có trong mọi client.",
    explanation: [
      "Trong Kubernetes, ClusterIP Service dùng kube-proxy (iptables hay IPVS) để chia kết nối ngẫu nhiên tới các pod. Vì cân bằng theo kết nối chứ không theo request, kết nối dài hạn như gRPC hay HTTP/2 dồn tải về vài pod. Đó là lý do cần client-side load balancing (headless service) hay service mesh cho các giao thức đó.",
      "Readiness quyết định instance có nằm trong danh sách hay không. Instance mới khởi động mà nhận traffic trước khi sẵn sàng, hay instance đang tắt vẫn nhận traffic vì danh sách chưa cập nhật, là nguồn lỗi phổ biến khi deploy. Cần readiness probe đúng và thời gian chờ trước khi tắt.",
      "Client-side load balancing hiện đại (gRPC xDS, Envoy, Finagle) hỗ trợ cân bằng theo số request đang chờ, ưu tiên cùng vùng để giảm chi phí mạng và latency, phát hiện instance bất thường để tạm loại bỏ, và retry sang instance khác.",
    ],
    followUps: [
      {
        question: "Cache DNS ở client gây vấn đề gì với service discovery?",
        answer: "Client giữ IP cũ sau khi instance đã bị thay, gây lỗi kết nối cho tới khi cache hết hạn. JVM cũ cache DNS rất lâu. Cần TTL ngắn, tôn trọng TTL ở client, và với connection pool thì giới hạn tuổi thọ kết nối để nó phân giải lại định kỳ.",
      },
      {
        question: "Zone-aware routing là gì và tại sao quan trọng trên cloud?",
        answer: "Ưu tiên gọi instance cùng availability zone để giảm latency và tránh phí truyền dữ liệu giữa zone (có thể rất lớn với service nói chuyện nhiều). Phải có cơ chế tràn sang zone khác khi zone hiện tại thiếu instance khỏe mạnh.",
      },
      {
        question: "Outlier detection hoạt động thế nào?",
        answer: "Load balancer theo dõi tỉ lệ lỗi hay latency theo từng instance, và tạm loại instance có hành vi bất thường (ví dụ 5 lỗi 5xx liên tiếp) trong một khoảng thời gian, rồi thử lại. Nhờ vậy một pod hỏng không tiếp tục nhận một phần traffic trong khi health check vẫn báo ổn.",
      },
    ],
  },
  {
    id: "microservices-senior-06",
    level: "senior",
    section: "Giao tiếp giữa các service",
    topics: ["event-design", "event-versioning", "thin-vs-fat-events"],
    question: "Thiết kế event giữa các service: event mỏng (chỉ id) hay event đầy đủ trạng thái? Versioning và tiến hóa schema event thế nào khi có nhiều consumer deploy độc lập?",
    answer: "Event mỏng (notification) chỉ báo 'đơn 42 đã thay đổi', consumer gọi lại API để lấy chi tiết: đơn giản, ít lộ dữ liệu, nhưng tạo lại coupling đồng bộ và tải lên service nguồn. Event đầy đủ (event-carried state transfer) chứa đủ dữ liệu để consumer xử lý độc lập: tách rời tốt hơn, nhưng payload lớn và schema là hợp đồng lớn hơn. Versioning: chỉ thêm field tùy chọn, không đổi nghĩa, kiểm tra tương thích bằng schema registry. Thay đổi phá vỡ thì phát song song event phiên bản mới (topic hay type mới) cho tới khi consumer chuyển hết.",
    explanation: [
      "Event mỏng có vấn đề về thời điểm: khi consumer gọi lại API, trạng thái có thể đã thay đổi tiếp. Consumer nhận được trạng thái mới nhất chứ không phải trạng thái lúc event xảy ra, điều này có thể tốt hoặc xấu tùy nghiệp vụ. Mỗi event lại gây N lời gọi API từ N consumer.",
      "Event đầy đủ nên mang trạng thái nghiệp vụ liên quan tại thời điểm xảy ra, cùng metadata chuẩn (event id duy nhất để idempotent, thời điểm xảy ra, aggregate id và version để sắp thứ tự, correlation id để truy vết). CloudEvents là một chuẩn metadata đáng tham khảo.",
      "Thay đổi phá vỡ (đổi kiểu, tách field, đổi ý nghĩa): phát OrderPlaced.v2 song song với v1, theo dõi consumer nào còn đọc v1 (qua consumer group lag), thông báo lịch ngừng, rồi gỡ v1. Đừng âm thầm đổi ý nghĩa của một field đã có, vì consumer không phát hiện được và dữ liệu sai lan khắp nơi.",
    ],
    example: String.raw`{
  "specversion": "1.0",
  "type": "com.shop.order.placed.v1",
  "source": "order-service",
  "id": "0b7f3c1e-6d6a-4c8e-9a51-2c1f0d6e9b21",
  "time": "2026-11-28T09:14:03Z",
  "subject": "order-42",
  "data": {
    "orderId": "42", "aggregateVersion": 3,
    "customerId": "c-981", "currency": "VND", "total": 1250000,
    "lines": [{ "sku": "SKU-1", "qty": 2, "unitPrice": 625000 }]
  }
}`,
    followUps: [
      {
        question: "Consumer nên xử lý field lạ và giá trị enum lạ thế nào?",
        answer: "Bỏ qua field lạ (tolerant reader), và có nhánh xử lý mặc định cho giá trị enum chưa biết (ghi log, bỏ qua, hay đưa vào hàng chờ xem xét) thay vì crash. Như vậy producer thêm field hay giá trị mới mà không làm vỡ consumer cũ.",
      },
      {
        question: "Event có nên chứa dữ liệu cá nhân không?",
        answer: "Chỉ chứa khi consumer thực sự cần, vì event được lưu trong broker theo retention, sao chép sang nhiều hệ thống, và khó xóa theo yêu cầu GDPR. Có thể chỉ gửi id rồi để consumer cần thì gọi API có kiểm soát, hoặc mã hóa field nhạy cảm theo từng người dùng (crypto-shredding).",
      },
      {
        question: "Làm sao biết một event đang có những consumer nào?",
        answer: "Theo dõi consumer group của topic, đăng ký consumer trong một danh mục (catalog) hay schema registry, và dùng contract test do consumer định nghĩa. Không biết ai đang dùng thì không thể thay đổi an toàn.",
      },
    ],
  },
  {
    id: "microservices-senior-07",
    level: "senior",
    section: "Giao tiếp giữa các service",
    topics: ["api-composition", "graphql-federation", "aggregation"],
    question: "Một màn hình cần dữ liệu từ 6 service. So sánh các cách tổng hợp: client gọi trực tiếp, BFF hay API composition, GraphQL federation, và read model dựng sẵn.",
    answer: "Client gọi trực tiếp: nhiều round-trip, lộ cấu trúc nội bộ, khó thay đổi, chỉ chấp nhận được với rất ít service. BFF hay composition: một lời gọi từ client, server gọi song song và ghép kết quả, đơn giản nhưng code ghép tăng dần. GraphQL federation: mỗi service sở hữu một phần schema, gateway lập kế hoạch truy vấn xuyên service, linh hoạt cho nhiều client. Read model dựng sẵn từ event: nhanh nhất và độc lập khi đọc, nhưng nhất quán cuối cùng và phải duy trì. Chọn theo tần suất truy cập, yêu cầu latency, và mức độ cần lọc, sắp xếp.",
    explanation: [
      "Composition phù hợp với trang chi tiết theo id: gọi song song, có deadline chung, phần không bắt buộc (gợi ý, đánh giá) có fallback rỗng khi lỗi để trang vẫn hiển thị. Không phù hợp với danh sách cần lọc hay sắp xếp theo dữ liệu nằm ở nhiều service.",
      "GraphQL federation (Apollo Federation và các triển khai tương thích) cho phép service đơn hàng mở rộng type User do service người dùng sở hữu. Gateway tự tạo truy vấn tới từng subgraph. Thách thức: N+1 xuyên service (cần batch hay DataLoader), giới hạn độ sâu và chi phí truy vấn, phân quyền theo field, và hiệu năng khó dự đoán khi client tự tạo truy vấn.",
      "Read model hợp với màn hình truy cập rất nhiều hay cần tìm kiếm và lọc phức tạp (trang danh sách đơn của admin, tìm kiếm sản phẩm). Đổi lại phải xử lý event trùng, sai thứ tự, và dựng lại khi thay đổi cấu trúc. Thường các hệ thống dùng kết hợp: read model cho danh sách, composition cho trang chi tiết.",
    ],
    followUps: [
      {
        question: "Một trong 6 service bị chậm thì trang nên hành xử thế nào?",
        answer: "Phân loại dữ liệu thành bắt buộc và tùy chọn. Thiếu dữ liệu bắt buộc thì trả lỗi rõ ràng, thiếu dữ liệu tùy chọn thì vẫn trả trang với phần đó trống hay hiển thị trạng thái tạm thời. Đặt timeout riêng ngắn cho phần tùy chọn để không làm chậm cả trang.",
      },
      {
        question: "Vì sao GraphQL dễ gây vấn đề hiệu năng hơn REST?",
        answer: "Client tự quyết định độ sâu và độ rộng của truy vấn, nên một truy vấn có thể kích hoạt hàng nghìn lời gọi resolver. Cần DataLoader để gộp truy vấn, giới hạn độ sâu và chi phí, persisted query cho client nội bộ, và giám sát theo từng truy vấn chứ không chỉ theo endpoint.",
      },
      {
        question: "Ai nên sở hữu code ghép dữ liệu trong BFF?",
        answer: "Team frontend sử dụng màn hình đó, vì họ biết cần dữ liệu gì và thay đổi thường xuyên nhất. Team backend sở hữu các API nền tảng ổn định. Nếu code ghép trở thành logic nghiệp vụ thực sự, nên đưa nó về một service có chủ sở hữu rõ ràng.",
      },
    ],
  },

  // ---------- 5. Nhất quán dữ liệu ----------
  {
    id: "microservices-middle-12",
    level: "middle",
    section: "Nhất quán dữ liệu",
    topics: ["two-phase-commit", "distributed-transactions"],
    question: "Vì sao microservices thường tránh distributed transaction (2PC/XA)? Cái giá của việc không có nó là gì và ta bù lại bằng những kỹ thuật nào?",
    answer: "2PC yêu cầu mọi bên tham gia giữ khóa trong khi chờ coordinator quyết định commit, nên một bên chậm hay coordinator chết thì mọi bên bị kẹt, latency tăng, và tính sẵn sàng bằng bên yếu nhất. Nhiều hệ thống (Kafka, nhiều NoSQL, API bên thứ ba) không hỗ trợ XA. Không có nó, ta phải chấp nhận nhất quán cuối cùng và bù lại bằng: transaction cục bộ kèm outbox, saga với hành động bù trừ, consumer idempotent, và đối soát.",
    explanation: [
      "Kịch bản lỗi kinh điển của 2PC: coordinator gửi 'prepare', các bên đồng ý và giữ khóa, rồi coordinator chết trước khi gửi 'commit'. Các bên không thể tự quyết, và giữ khóa vô thời hạn cho tới khi coordinator phục hồi. Khi tải cao, khóa bị giữ lâu làm giảm throughput toàn hệ thống.",
      "Cái giá của nhất quán cuối cùng: có những khoảng thời gian dữ liệu giữa các service không khớp (đơn đã tạo nhưng chưa trừ kho), có thể có trạng thái trung gian mà người dùng nhìn thấy, và phải thiết kế hành động bù trừ cho từng bước có thể thất bại. Logic xử lý lỗi trở nên phức tạp hơn nhiều so với một lệnh rollback.",
      "Bộ công cụ thay thế: outbox đảm bảo 'đã commit thì chắc chắn có event', consumer idempotent đảm bảo xử lý lại an toàn, saga điều phối chuỗi bước và bù trừ, đối soát định kỳ phát hiện và sửa lệch còn sót. Thiết kế ranh giới service tốt để giảm số giao dịch cần xuyên service ngay từ đầu.",
    ],
    followUps: [
      {
        question: "Có hệ thống nào làm transaction phân tán hiệu quả không?",
        answer: "Có, các database phân tán như Spanner, CockroachDB, YugabyteDB làm transaction xuyên node với đồng thuận (Raft, Paxos) và đồng hồ chính xác. Nhưng đó là transaction bên trong một hệ thống database, không phải giữa các service có database khác nhau.",
      },
      {
        question: "TCC (Try-Confirm-Cancel) khác saga thế nào?",
        answer: "TCC giữ chỗ tài nguyên ở bước Try (tạm giữ tiền, tạm giữ hàng), rồi Confirm hay Cancel cho mọi bên. Nó giống 2PC ở tầng nghiệp vụ, tránh được trạng thái 'đã làm rồi phải hoàn tác' của saga, nhưng mỗi service phải hỗ trợ cả ba thao tác và xử lý giữ chỗ hết hạn.",
      },
      {
        question: "Làm sao giải thích cho product owner về nhất quán cuối cùng?",
        answer: "Dùng ví dụ thực tế quen thuộc: chuyển khoản liên ngân hàng có trạng thái 'đang xử lý', đặt hàng online nhận email xác nhận sau vài phút. Trình bày rõ màn hình nào thấy dữ liệu trễ bao lâu, khi nào cần bù trừ, và cách UI thể hiện trạng thái trung gian.",
      },
    ],
  },
  {
    id: "microservices-middle-13",
    level: "middle",
    section: "Nhất quán dữ liệu",
    topics: ["reference-data", "local-copy", "data-replication"],
    question: "Service A thường xuyên cần dữ liệu tham chiếu của service B (tên sản phẩm, thông tin khách hàng). Nên gọi API mỗi lần, cache, hay giữ một bản sao cục bộ qua event? Đánh đổi của từng cách là gì?",
    answer: "Gọi API mỗi lần: luôn mới nhất nhưng tạo phụ thuộc đồng bộ, tăng latency, B chết thì A cũng lỗi. Cache với TTL: giảm tải và latency, chấp nhận dữ liệu cũ trong TTL, vẫn phụ thuộc B khi cache miss. Bản sao cục bộ cập nhật qua event: A hoàn toàn độc lập khi đọc, truy vấn và JOIN được với dữ liệu của mình, nhưng nhất quán cuối cùng, tốn lưu trữ, và cần cơ chế dựng lại khi lệch. Chọn theo tần suất đọc, yêu cầu độ tươi, và mức độ quan trọng.",
    explanation: [
      "Bản sao cục bộ chỉ nên chứa những field A thực sự cần, theo model của A (không sao chép nguyên schema của B). Ví dụ service đơn hàng giữ bảng products_snapshot(id, name, is_active) được cập nhật từ event ProductUpdated, đủ để hiển thị và kiểm tra cơ bản.",
      "Cần phân biệt dữ liệu tham chiếu với dữ liệu tại thời điểm giao dịch: giá và tên sản phẩm lúc đặt hàng nên được sao chép vào chính đơn hàng (snapshot lịch sử), vì chúng không được thay đổi khi sản phẩm đổi giá sau này. Đây không phải denormalization mà là ghi nhận sự thật lịch sử.",
      "Với quyết định quan trọng, đọc từ nguồn (B) tại thời điểm quyết định dù có bản sao. Ví dụ giá dùng để tính tiền phải lấy từ service định giá lúc thanh toán, không lấy từ bản sao có thể cũ.",
    ],
    followUps: [
      {
        question: "Bản sao cục bộ khởi tạo lần đầu bằng cách nào khi event chỉ có từ bây giờ?",
        answer: "Lấy snapshot ban đầu qua API phân trang hay export của B (hoặc đọc topic compacted từ đầu), ghi nhận vị trí event tương ứng, rồi áp dụng event từ vị trí đó. Phải xử lý idempotent vì snapshot và event có thể chồng lên nhau.",
      },
      {
        question: "Khi B xóa một bản ghi thì bản sao ở A xử lý thế nào?",
        answer: "B phát event xóa (hay tombstone trên topic compacted), A đánh dấu hoặc xóa bản sao. Nếu A còn tham chiếu tới bản ghi đó (đơn hàng cũ trỏ tới sản phẩm đã xóa), thường nên giữ dạng 'đã ngừng' thay vì xóa cứng, để dữ liệu lịch sử vẫn hiển thị được.",
      },
      {
        question: "Nhiều service cùng giữ bản sao dữ liệu khách hàng có rủi ro gì?",
        answer: "Dữ liệu cá nhân lan ra nhiều nơi, khó xóa theo yêu cầu, và bề mặt rò rỉ lớn hơn. Chỉ sao chép field thực sự cần, ưu tiên id và dữ liệu không nhạy cảm, và có quy trình lan truyền yêu cầu xóa tới mọi bản sao.",
      },
    ],
  },
  {
    id: "microservices-senior-08",
    level: "senior",
    section: "Nhất quán dữ liệu",
    topics: ["idempotency", "event-ordering", "read-model-rebuild"],
    question: "Consumer xử lý event từ nhiều service để dựng read model gặp các vấn đề: event trùng, đến sai thứ tự, event của entity chưa tồn tại, và nhu cầu dựng lại toàn bộ. Thiết kế consumer để xử lý tất cả những điều này.",
    answer: "Idempotent theo event id (bảng processed_events hay upsert tự nhiên). Chống sai thứ tự bằng aggregate version: chỉ áp dụng event có version mới hơn version đã lưu cho entity đó. Event của entity chưa tồn tại thì tạo bản ghi tạm từ dữ liệu có sẵn, hoặc đưa vào hàng chờ và thử lại sau. Dựng lại bằng cách ghi vào bảng hay index mới từ đầu nguồn event, rồi chuyển đổi khi bắt kịp (blue-green cho read model).",
    explanation: [
      "Event đến sai thứ tự xảy ra khi event từ nhiều topic hay nhiều partition, khi retry làm event cũ đến muộn, hay khi xử lý song song. Lưu last_version theo entity: UPDATE ... WHERE id = ? AND version < ? đảm bảo event cũ không ghi đè dữ liệu mới. Event mang trạng thái đầy đủ giúp việc này đơn giản hơn nhiều so với event chỉ chứa thay đổi.",
      "Event phụ thuộc lẫn nhau từ nhiều nguồn (ShipmentCreated đến trước OrderPlaced vì khác topic): cho phép tạo bản ghi dở dang với những gì đang có rồi bổ sung sau, thay vì yêu cầu thứ tự toàn cục. Read model nên chịu được dữ liệu chưa đầy đủ.",
      "Dựng lại: tạo bảng orders_view_v2, consumer group mới đọc từ đầu (topic phải có retention đủ dài hay là compacted, hoặc dùng snapshot của nguồn), khi lag về gần 0 thì chuyển truy vấn sang v2, sau đó xóa v1. Thiết kế này còn cho phép thay đổi cấu trúc read model mà không downtime.",
    ],
    example: String.raw`-- Áp dụng event chỉ khi mới hơn trạng thái hiện tại
INSERT INTO order_view (order_id, status, total, version)
VALUES ($1, $2, $3, $4)
ON CONFLICT (order_id) DO UPDATE
SET status = EXCLUDED.status, total = EXCLUDED.total, version = EXCLUDED.version
WHERE order_view.version < EXCLUDED.version;`,
    followUps: [
      {
        question: "Bảng processed_events phình to mãi thì sao?",
        answer: "Chỉ cần giữ event id trong khoảng thời gian event có thể bị giao lại (retention của topic cộng biên an toàn), rồi xóa định kỳ hay partition theo thời gian. Nếu upsert theo version đã idempotent tự nhiên thì có thể không cần bảng này.",
      },
      {
        question: "Consumer lỗi giữa chừng khi đang cập nhật nhiều bảng của read model thì sao?",
        answer: "Gói việc cập nhật read model và việc ghi nhận event đã xử lý (hay offset) trong cùng một transaction của database đích. Như vậy hoặc cả hai được ghi, hoặc không gì cả, và event được xử lý lại an toàn.",
      },
      {
        question: "Làm sao đo độ trễ của read model so với nguồn?",
        answer: "Ghi thời điểm xảy ra của event và thời điểm áp dụng vào read model, xuất metric độ trễ (theo thời gian, không chỉ theo số message), và cảnh báo khi vượt ngưỡng mà sản phẩm chấp nhận. Hiển thị 'cập nhật lần cuối' trên UI nếu phù hợp.",
      },
    ],
  },
  {
    id: "microservices-senior-09",
    level: "senior",
    section: "Nhất quán dữ liệu",
    topics: ["workflow-engine", "temporal", "orchestration", "durable-execution"],
    question: "Với quy trình nghiệp vụ dài và nhiều bước (onboarding khách hàng, xử lý khoản vay), khi nào nên dùng workflow engine (Temporal, Step Functions, Camunda) thay vì tự viết saga bằng state machine và message?",
    answer: "Dùng workflow engine khi quy trình có nhiều bước, chạy lâu (hàng giờ tới hàng tháng), có chờ đợi con người hay hệ thống ngoài, nhiều nhánh, timeout và bù trừ phức tạp, và cần nhìn thấy được trạng thái từng instance. Engine cung cấp sẵn lưu trạng thái bền vững, retry, timer, và khả năng tiếp tục sau crash. Tự viết phù hợp khi quy trình ngắn và đơn giản (2–3 bước), hoặc khi không muốn thêm một hạ tầng quan trọng.",
    explanation: [
      "Tự viết saga thường bắt đầu đơn giản rồi phình ra: bảng trạng thái, job quét các bước bị kẹt, timer cho timeout, logic retry rải rác, bù trừ cho từng nhánh. Cuối cùng bạn đã tự viết một workflow engine kém chất lượng, không có công cụ để xem và sửa từng instance.",
      "Temporal (durable execution): quy trình viết như code thông thường (gọi activity, sleep 3 ngày, chờ tín hiệu), engine ghi lại lịch sử và chạy lại (replay) code để khôi phục trạng thái sau crash. Ràng buộc quan trọng: code workflow phải tất định, nên không gọi thời gian thực, random hay I/O trực tiếp, mà đi qua API của engine.",
      "Cái giá: thêm một hạ tầng quan trọng cần vận hành (hay trả phí dịch vụ cloud), mô hình lập trình mới cần học, và versioning khi sửa code của workflow đang chạy dở (hàng nghìn instance đang ở giữa quy trình cũ). Đánh giá theo độ phức tạp thực tế của quy trình và năng lực đội ngũ.",
    ],
    followUps: [
      {
        question: "Vì sao code workflow trong Temporal phải tất định?",
        answer: "Engine khôi phục trạng thái bằng cách chạy lại code workflow từ đầu và đối chiếu với lịch sử sự kiện đã ghi. Nếu code gọi random hay đọc thời gian thực, lần chạy lại cho kết quả khác và lệch khỏi lịch sử. Mọi thứ không tất định phải đi qua activity hay API của engine.",
      },
      {
        question: "Sửa logic của một workflow đang có hàng nghìn instance chạy dở thì làm sao?",
        answer: "Dùng cơ chế versioning của engine (đánh dấu nhánh code theo phiên bản để instance cũ đi đường cũ, instance mới đi đường mới), hoặc để instance cũ chạy hết theo code cũ trong khi instance mới dùng workflow mới. Không sửa thẳng logic mà không tính tới instance đang chạy.",
      },
      {
        question: "Activity trong workflow engine có cần idempotent không?",
        answer: "Có. Engine đảm bảo at-least-once cho activity: một activity có thể chạy lại khi worker crash sau khi hoàn thành nhưng trước khi báo kết quả. Gọi API bên ngoài phải kèm idempotency key, thường dẫn xuất từ id của workflow và activity.",
      },
    ],
  },

  // ---------- 6. Vận hành microservices ----------
  {
    id: "microservices-middle-14",
    level: "middle",
    section: "Vận hành microservices",
    topics: ["testing-strategy", "contract-testing", "test-environments"],
    question: "Chiến lược kiểm thử cho hệ thống microservices nên thế nào: cân bằng unit test, integration test, contract test và end-to-end test ra sao, và môi trường test nên tổ chức thế nào?",
    answer: "Phần lớn là unit test cho logic và integration test trong phạm vi một service (với database và broker thật qua Testcontainers, service khác được giả lập). Contract test đảm bảo các service vẫn hiểu nhau khi deploy độc lập. Chỉ giữ một số ít end-to-end test cho các luồng nghiệp vụ quan trọng nhất, vì chúng chậm và hay chập chờn. Môi trường: môi trường tạm thời theo PR cho service đang thay đổi, phần còn lại dùng bản giả lập hoặc môi trường dùng chung ổn định.",
    explanation: [
      "Bộ end-to-end test lớn xuyên 20 service gần như luôn thất bại vì một lý do nào đó không liên quan tới thay đổi (dữ liệu test bẩn, một service khác đang deploy), team mất niềm tin và bắt đầu bỏ qua kết quả. Dồn công sức xuống các tầng test nhanh và ổn định hơn.",
      "Contract test theo hướng consumer (Pact): consumer ghi lại các tương tác nó cần, provider tự kiểm tra trong CI rằng vẫn đáp ứng được. Kết hợp với 'can I deploy' kiểm tra phiên bản sắp deploy có tương thích với các phiên bản đang chạy ở production không. Với event, kiểm tra tương thích schema trong schema registry.",
      "Test ở production theo cách an toàn cũng là một phần của chiến lược: canary, feature flag, synthetic monitoring (các giao dịch giả chạy liên tục trên production), vì nhiều lỗi chỉ xuất hiện với dữ liệu và tải thật.",
    ],
    followUps: [
      {
        question: "Vì sao không dùng H2 hay SQLite in-memory thay cho database thật trong integration test?",
        answer: "Chúng khác database production về cú pháp, kiểu dữ liệu, hành vi khóa và isolation. Test pass trên H2 nhưng fail trên PostgreSQL là chuyện thường. Testcontainers chạy đúng phiên bản database thật trong Docker với chi phí khởi động vài giây.",
      },
      {
        question: "Môi trường tạm thời theo PR (ephemeral environment) hoạt động thế nào?",
        answer: "Mỗi PR tạo một namespace riêng chạy phiên bản mới của service đang sửa, các service khác dùng bản ổn định chung hay bản giả lập, và routing theo header đưa request test tới đúng phiên bản. Tự động xóa khi PR đóng để kiểm soát chi phí.",
      },
      {
        question: "Synthetic monitoring khác end-to-end test thế nào?",
        answer: "Synthetic monitoring chạy liên tục trên production để phát hiện sự cố sớm (đăng nhập, tìm kiếm, đặt hàng thử với tài khoản test), là một dạng giám sát. End-to-end test chạy trước khi deploy để ngăn lỗi lọt ra. Cả hai bổ sung cho nhau.",
      },
    ],
  },
  {
    id: "microservices-middle-15",
    level: "middle",
    section: "Vận hành microservices",
    topics: ["independent-deployment", "backward-compatibility", "ci-cd"],
    question: "Điều kiện nào để mỗi service thật sự deploy được độc lập? Những thay đổi nào thường phá vỡ khả năng này và cách thực hiện chúng an toàn?",
    answer: "Mỗi service có pipeline riêng, API và event có hợp đồng được version, mọi thay đổi tương thích ngược để phiên bản cũ và mới của các service khác nhau cùng chạy được, database riêng với migration tương thích, và không có thư viện dùng chung bắt buộc nâng cấp đồng loạt. Những thay đổi hay phá vỡ: đổi hay xóa field API, đổi ý nghĩa event, migration database không tương thích. Thực hiện bằng expand-contract và feature flag.",
    explanation: [
      "Kiểm tra nhanh: nếu bạn có thể deploy service A lên production vào thứ Ba mà không cần biết service B có deploy hay không, A thực sự độc lập. Nếu release notes thường có câu 'phải deploy X trước Y', hệ thống đang gắn chặt.",
      "Expand-contract cho API: thêm field hay endpoint mới song song với cái cũ, deploy provider trước. Consumer chuyển sang dùng cái mới, deploy theo nhịp riêng. Khi đo được không còn ai dùng cái cũ thì gỡ. Mỗi bước tương thích với mọi tổ hợp phiên bản đang chạy.",
      "Feature flag tách deploy khỏi release: code mới lên production nhưng tắt, bật dần sau khi các service liên quan đã sẵn sàng. Nhờ vậy các thay đổi cần phối hợp nhiều service không cần deploy cùng lúc, chỉ cần bật flag theo đúng thứ tự.",
    ],
    followUps: [
      {
        question: "Rolling deploy khiến hai phiên bản của cùng một service chạy song song. Điều đó ảnh hưởng gì?",
        answer: "Trong vài phút, request và message có thể được xử lý bởi cả phiên bản cũ lẫn mới. Phiên bản cũ phải chịu được dữ liệu và message do phiên bản mới tạo ra và ngược lại. Đây là lý do mọi thay đổi định dạng dữ liệu phải tương thích hai chiều.",
      },
      {
        question: "Tần suất deploy và lead time liên quan gì tới microservices?",
        answer: "Lợi ích chính của microservices là các team deploy thường xuyên và độc lập. Các chỉ số DORA (tần suất deploy, lead time, tỉ lệ thay đổi gây lỗi, thời gian khôi phục) đo được điều đó. Nếu sau khi tách service mà các chỉ số không cải thiện, kiến trúc chưa mang lại giá trị mong muốn.",
      },
      {
        question: "Có nên version API bằng URL (/v2) cho mọi thay đổi không?",
        answer: "Không. Phần lớn thay đổi có thể làm tương thích ngược mà không cần version mới. Version lớn chỉ dành cho thay đổi phá vỡ thật sự không tránh được, vì mỗi version song song là thêm chi phí duy trì.",
      },
    ],
  },
  {
    id: "microservices-middle-16",
    level: "middle",
    section: "Vận hành microservices",
    topics: ["service-mesh", "sidecar", "istio", "linkerd"],
    question: "Service mesh (Istio, Linkerd) cung cấp những gì? Khi nào nó đáng với chi phí vận hành, và khi nào thư viện trong ứng dụng là đủ?",
    answer: "Mesh đặt proxy (sidecar hay theo node, như chế độ ambient) cạnh mỗi service để xử lý giao tiếp mạng một cách đồng nhất: mTLS và danh tính workload, chính sách truy cập giữa service, retry, timeout, circuit breaking, cân bằng tải theo request, chia traffic cho canary, và metric hay trace cho mọi lời gọi mà không sửa code. Đáng giá khi có nhiều service, nhiều ngôn ngữ, và yêu cầu bảo mật hay zero trust. Với vài service cùng một ngôn ngữ, thư viện cùng cấu hình chuẩn thường đủ và rẻ hơn.",
    explanation: [
      "Lợi ích lớn nhất thường là bảo mật và khả năng quan sát đồng nhất: mọi kết nối được mã hóa và xác thực, mọi lời gọi có metric RED, mà không phụ thuộc từng team có nhớ làm hay không. Với tổ chức có service viết bằng 4 ngôn ngữ, duy trì thư viện tương đương cho từng ngôn ngữ rất tốn kém.",
      "Chi phí: thêm latency mỗi bước nhảy (thường vài trăm micro giây tới 1–2 ms), tài nguyên cho proxy, độ phức tạp vận hành của control plane, và một lớp mới mà sự cố có thể xuất phát từ đó (cấu hình sai làm sập giao tiếp toàn cluster). Đội ngũ cần hiểu mesh để debug được.",
      "Cẩn trọng với cấu hình trùng lặp: retry ở cả ứng dụng lẫn mesh nhân số lần thử lên nhiều lần. Timeout của mesh ngắn hơn timeout ứng dụng gây lỗi khó hiểu. Hãy quyết định rõ chính sách nào đặt ở đâu.",
    ],
    followUps: [
      {
        question: "Sidecar và chế độ ambient (không sidecar) khác nhau thế nào?",
        answer: "Sidecar chạy một proxy trong mỗi pod: cô lập tốt nhưng tốn tài nguyên và phức tạp khi khởi động hay tắt pod. Ambient (Istio) dùng proxy theo node cho mTLS ở tầng L4, và chỉ thêm proxy L7 khi cần tính năng HTTP, nên giảm chi phí và đơn giản hóa vòng đời pod.",
      },
      {
        question: "Mesh có thay được circuit breaker và timeout trong code không?",
        answer: "Có thể cho phần lớn trường hợp, nhưng ứng dụng vẫn cần xử lý khi lời gọi thất bại (fallback, thông báo lỗi có ý nghĩa), vì mesh không hiểu nghiệp vụ. Timeout theo deadline của request và fallback có ý nghĩa nghiệp vụ vẫn thuộc về ứng dụng.",
      },
      {
        question: "Sidecar gây vấn đề gì khi pod khởi động hay tắt?",
        answer: "Ứng dụng khởi động trước sidecar thì lời gọi ra ngoài thất bại. Sidecar tắt trước ứng dụng thì request đang xử lý bị cắt. Job chạy xong mà sidecar không tắt thì pod không kết thúc. Kubernetes native sidecar (init container với restartPolicy Always) giải quyết phần lớn vấn đề thứ tự này.",
      },
    ],
  },
  {
    id: "microservices-middle-17",
    level: "middle",
    section: "Vận hành microservices",
    topics: ["developer-experience", "local-development", "mocking"],
    question: "Khi hệ thống có hàng chục service, lập trình viên phát triển và debug ở máy cá nhân thế nào cho hiệu quả?",
    answer: "Không cố chạy toàn bộ hệ thống ở local. Chạy service đang sửa cùng các phụ thuộc trực tiếp ở dạng nhẹ (Docker Compose với database và broker, bản giả lập của service khác dựa trên contract), hoặc chạy service ở local nhưng kết nối vào một môi trường dùng chung (Telepresence, mirrord) để gọi các service thật. Đầu tư vào dữ liệu mẫu, script khởi động một lệnh, và observability ở môi trường dev.",
    explanation: [
      "Chạy 30 service ở local làm máy quá tải, mất hàng giờ để thiết lập, và luôn có service nào đó bị hỏng. Năng suất của cả tổ chức giảm mạnh, và lập trình viên bắt đầu đẩy code lên môi trường chung để thử, gây xung đột với người khác.",
      "Các công cụ như Telepresence hay mirrord cho phép service chạy ở máy cá nhân nhận traffic từ cluster (thường lọc theo header để chỉ request của bạn tới đây), trong khi vẫn gọi được các service khác trong cluster. Debug bằng IDE với dữ liệu và phụ thuộc gần với thật.",
      "Bản giả lập dựa trên contract (WireMock, Prism từ OpenAPI, stub sinh từ Pact) cho phép phát triển khi service phụ thuộc chưa xong hay khó chạy. Cần giữ chúng đồng bộ với hợp đồng thật để tránh 'chạy tốt trên mock, hỏng khi tích hợp'.",
    ],
    followUps: [
      {
        question: "Dữ liệu cho môi trường dev nên lấy ở đâu?",
        answer: "Script tạo dữ liệu mẫu (seed) có cấu trúc gần với thực tế và bao phủ các trường hợp quan trọng, được version cùng code. Tránh sao chép dữ liệu production vì rủi ro bảo mật và quyền riêng tư.",
      },
      {
        question: "Thời gian từ lúc clone repo tới lúc chạy được service có quan trọng không?",
        answer: "Rất quan trọng, vì nó ảnh hưởng tới onboarding và tốc độ thử nghiệm hằng ngày. Mục tiêu nên là một lệnh và vài phút. Đo nó định kỳ và coi việc nó tăng dần như một loại nợ kỹ thuật.",
      },
      {
        question: "Platform team giúp gì cho trải nghiệm lập trình viên?",
        answer: "Cung cấp 'đường trải nhựa' (golden path): template tạo service mới đã có sẵn CI/CD, logging, tracing, health check, cấu hình bảo mật, cùng công cụ môi trường dev. Các team sản phẩm tập trung vào nghiệp vụ thay vì tự giải lại cùng một bài toán hạ tầng.",
      },
    ],
  },
  {
    id: "microservices-senior-10",
    level: "senior",
    section: "Vận hành microservices",
    topics: ["tail-latency", "fan-out", "hedged-requests", "deadlines"],
    question: "Vì sao khi một request fan-out tới nhiều service hay nhiều shard, tail latency (p99) của toàn bộ request tệ hơn nhiều so với p99 của từng service? Các kỹ thuật nào giảm được điều này?",
    answer: "Request phải chờ phản hồi chậm nhất trong N lời gọi. Nếu mỗi service có 1% request chậm (p99), thì với 100 lời gọi song song, xác suất ít nhất một lời gọi chậm là khoảng 63%, nên p99 của một service trở thành gần với trung vị của cả request. Kỹ thuật giảm: giảm fan-out, hedged request (gửi thêm bản sao khi lời gọi đầu chậm hơn p95), deadline lan truyền, trả kết quả một phần, và giảm nguồn gây biến động latency (GC, tranh chấp tài nguyên).",
    explanation: [
      "Đây là luận điểm của bài báo 'The Tail at Scale' (Jeff Dean, Luiz Barroso). Hệ thống lớn không thể loại bỏ hoàn toàn biến động latency của từng máy, nên phải thiết kế để chịu được nó ở mức hệ thống.",
      "Hedged request: gửi request tới một replica, nếu chưa có phản hồi sau thời gian bằng p95 thì gửi thêm tới replica khác, lấy cái về trước và hủy cái còn lại. Chỉ tăng tải khoảng 5% nhưng giảm tail latency đáng kể. Chỉ áp dụng cho thao tác đọc hay thao tác idempotent.",
      "Kết quả một phần: tìm kiếm trên 100 shard có thể trả kết quả từ 98 shard đã phản hồi trong deadline thay vì chờ 2 shard chậm, nếu nghiệp vụ chấp nhận. Lan truyền deadline giúp các tầng dưới ngừng làm việc khi tầng trên đã bỏ cuộc, tránh lãng phí tài nguyên vào request không còn ai chờ.",
    ],
    followUps: [
      {
        question: "Hedged request có nguy cơ gì?",
        answer: "Nếu hệ thống đang quá tải chung, gửi thêm bản sao làm tải tăng và tình trạng tệ hơn. Cần giới hạn tỉ lệ hedge (ví dụ không quá 5% số request), chỉ hedge khi phản hồi thực sự chậm, và tắt khi phát hiện quá tải toàn hệ thống.",
      },
      {
        question: "Vì sao đo trung bình latency là không đủ trong trường hợp này?",
        answer: "Trung bình che giấu phần đuôi phân phối, trong khi trải nghiệm người dùng và latency của request fan-out bị chi phối bởi phần đuôi. Cần đo p99, p99.9, và đo latency từ phía người gọi (bao gồm cả thời gian chờ trong hàng đợi), không chỉ thời gian xử lý ở server.",
      },
      {
        question: "Nguyên nhân phổ biến gây biến động latency trên một máy là gì?",
        answer: "GC pause, CPU throttling trong container, tranh chấp với tiến trình khác trên cùng máy (noisy neighbor), compaction hay flush của storage, cache miss sau khi deploy, và hàng đợi trong connection pool. Giảm từng nguồn này giúp thu hẹp phần đuôi.",
      },
    ],
  },
  {
    id: "microservices-senior-11",
    level: "senior",
    section: "Vận hành microservices",
    topics: ["conways-law", "team-topologies", "ownership"],
    question: "Định luật Conway ảnh hưởng thế nào tới kiến trúc microservices? Tổ chức team và quyền sở hữu service ra sao để kiến trúc không bị xói mòn?",
    answer: "Định luật Conway: hệ thống phản ánh cấu trúc giao tiếp của tổ chức tạo ra nó. Ranh giới service không khớp ranh giới team sẽ bị kéo dần về phía cấu trúc team, thông qua coupling, service dùng chung không ai sở hữu, và việc phải phối hợp liên tục. 'Inverse Conway maneuver': thiết kế cấu trúc team theo kiến trúc mong muốn. Mỗi service có đúng một team sở hữu, chịu trách nhiệm từ phát triển tới vận hành (you build it, you run it).",
    explanation: [
      "Team Topologies đề xuất bốn loại team: stream-aligned (theo một luồng giá trị nghiệp vụ, phần lớn các team), platform (cung cấp nền tảng tự phục vụ), enabling (giúp các team khác học kỹ năng mới), và complicated-subsystem (sở hữu phần cần chuyên môn sâu như engine định giá). Cấu trúc này giảm sự phụ thuộc giữa các team.",
      "Service không có chủ hay có nhiều chủ là nguồn sự cố và nợ kỹ thuật: không ai cập nhật dependency, cảnh báo không ai nhận, thay đổi không ai review kỹ. Duy trì danh mục service (Backstage) với chủ sở hữu, on-call, tài liệu, và mức độ quan trọng.",
      "Tải nhận thức (cognitive load) của một team là giới hạn thực tế: một team 6 người không thể sở hữu tốt 25 service. Khi ranh giới team thay đổi (tái cơ cấu), quyền sở hữu service cũng phải được rà soát lại, nếu không kiến trúc sẽ dần lệch khỏi tổ chức.",
    ],
    followUps: [
      {
        question: "'You build it, you run it' có nghĩa là mọi team phải tự vận hành hạ tầng không?",
        answer: "Không. Team chịu trách nhiệm về service của mình trên production (on-call, cảnh báo, hiệu năng), nhưng dựa trên nền tảng do platform team cung cấp (cluster, CI/CD, observability) qua giao diện tự phục vụ. Mục tiêu là giảm phụ thuộc và vòng phản hồi ngắn, không phải bắt mọi người làm SRE.",
      },
      {
        question: "Một tính năng mới cần sửa service của 3 team khác nhau thì xử lý thế nào?",
        answer: "Nếu xảy ra thường xuyên, đó là dấu hiệu ranh giới service hay ranh giới team đang sai và cần điều chỉnh. Ngắn hạn: một team dẫn dắt, các team khác cung cấp API, hoặc dùng mô hình inner source (team dẫn dắt gửi PR, team sở hữu review).",
      },
      {
        question: "Làm sao đánh giá tải nhận thức của một team?",
        answer: "Số service và hệ thống họ sở hữu, số công nghệ khác nhau phải nắm, số team họ phải phối hợp thường xuyên, khối lượng on-call và thời gian xử lý sự cố. Hỏi trực tiếp team cũng rất hữu ích. Tải quá cao thì cần giảm phạm vi sở hữu hay đầu tư thêm vào nền tảng.",
      },
    ],
  },
  {
    id: "microservices-senior-12",
    level: "senior",
    section: "Vận hành microservices",
    topics: ["shared-libraries", "service-chassis", "platform"],
    question: "Trong microservices, những mối quan tâm chung (logging, tracing, xác thực, cấu hình, health check) nên được chia sẻ qua thư viện dùng chung, service template (chassis), hay hạ tầng (sidecar, mesh)? Đánh đổi của mỗi cách là gì?",
    answer: "Thư viện dùng chung: tích hợp sâu, hiệu năng tốt, nhưng phụ thuộc ngôn ngữ, phải cập nhật trên mọi service, và dễ trở thành coupling nếu chứa logic nghiệp vụ. Service template (chassis): khởi đầu nhanh và đồng nhất, nhưng service đã tạo sẽ lệch dần khỏi template. Hạ tầng (sidecar, mesh, agent): độc lập ngôn ngữ và cập nhật tập trung, nhưng thêm độ phức tạp vận hành và không truy cập được ngữ cảnh bên trong ứng dụng. Thực tế kết hợp cả ba theo từng mối quan tâm.",
    explanation: [
      "Nguyên tắc 'DRY' cần được áp dụng thận trọng giữa các service: trùng lặp một ít code giữa hai service thường rẻ hơn coupling do thư viện chung tạo ra. Thư viện chung nên giới hạn ở hạ tầng, có version rõ ràng theo semver, và cho phép mỗi service nâng cấp theo nhịp của mình.",
      "Template giúp mọi service mới có sẵn đường trải nhựa. Vấn đề là cập nhật template sau này không tự lan tới service cũ. Công cụ như Renovate hay script codemod giúp đẩy thay đổi chung (cấu hình bảo mật mới, phiên bản runtime) tới hàng trăm repo.",
      "OpenTelemetry là ví dụ kết hợp tốt: SDK hoặc auto-instrumentation trong ứng dụng để có ngữ cảnh chi tiết, collector chạy như sidecar hay agent để xử lý, lấy mẫu và gửi đi, tách biệt khỏi ứng dụng. Mỗi lớp làm đúng phần nó làm tốt nhất.",
    ],
    followUps: [
      {
        question: "Phải vá một lỗ hổng bảo mật trong thư viện dùng chung cho 200 service thì làm thế nào cho nhanh?",
        answer: "Cần chuẩn bị trước: danh mục service với dependency (SBOM), bot tự động tạo PR nâng cấp, pipeline CI/CD đủ tin cậy để merge và deploy hàng loạt, và chỉ số theo dõi tỉ lệ service đã vá. Thiếu những thứ đó thì một lần vá có thể kéo dài hàng tuần.",
      },
      {
        question: "Khi nào trùng lặp code giữa các service là chấp nhận được?",
        answer: "Khi code đó thuộc về các ngữ cảnh khác nhau và có thể tiến hóa khác nhau (hai service đều có class Address nhưng với quy tắc khác nhau), hoặc khi chi phí phối hợp thay đổi một thư viện chung lớn hơn chi phí duy trì hai bản. Trùng lặp quy tắc nghiệp vụ cốt lõi thì nên tránh.",
      },
      {
        question: "Agent hay sidecar thì không thấy được gì so với thư viện trong ứng dụng?",
        answer: "Không thấy ngữ cảnh nghiệp vụ (user id, tenant, loại thao tác), span bên trong ứng dụng (query nào chậm trong request), và không thể ra quyết định dựa trên logic ứng dụng. Vì vậy observability tốt luôn cần ít nhất một phần instrumentation trong code.",
      },
    ],
  },
  {
    id: "microservices-senior-13",
    level: "senior",
    section: "Vận hành microservices",
    topics: ["cell-based-architecture", "blast-radius", "isolation"],
    question: "Kiến trúc dạng cell (cell-based architecture) là gì? Nó giới hạn phạm vi ảnh hưởng của sự cố (blast radius) thế nào và có những chi phí gì?",
    answer: "Hệ thống được nhân bản thành nhiều cell độc lập, mỗi cell là một bản sao đầy đủ của stack (service, database, cache) phục vụ một phần khách hàng. Một lớp định tuyến mỏng đưa mỗi khách hàng tới cell của họ. Sự cố, deploy lỗi, hay khách hàng gây tải bất thường chỉ ảnh hưởng một cell thay vì toàn bộ người dùng. Chi phí là hạ tầng nhân lên, vận hành nhiều bản sao, di chuyển khách hàng giữa các cell, và các tính năng cần dữ liệu xuyên cell trở nên phức tạp.",
    explanation: [
      "AWS, Slack, DoorDash và nhiều hệ thống lớn dùng cách này. Thay vì 100% người dùng bị ảnh hưởng khi một database chính gặp sự cố, chỉ những người dùng thuộc cell đó (ví dụ 5%) bị ảnh hưởng. Deploy theo từng cell cũng hoạt động như canary tự nhiên.",
      "Lớp định tuyến phải cực kỳ đơn giản và ổn định, vì nó là thành phần duy nhất dùng chung. Ánh xạ khách hàng sang cell nên được cache rộng rãi và có thể hoạt động khi kho ánh xạ tạm thời không truy cập được.",
      "Những gì khó: tính năng xuyên khách hàng (tìm kiếm toàn cục, báo cáo tổng), di chuyển một khách hàng lớn sang cell khác (giống migration dữ liệu không downtime), kích thước cell (đủ nhỏ để giới hạn ảnh hưởng, đủ lớn để không quá tốn kém), và công cụ vận hành phải quản lý được hàng chục cell như một hệ thống.",
    ],
    followUps: [
      {
        question: "Cell khác với sharding database thông thường thế nào?",
        answer: "Sharding chỉ chia dữ liệu, các service phía trên vẫn dùng chung và một lỗi ở tầng service ảnh hưởng mọi shard. Cell chia toàn bộ stack, nên lỗi ở bất kỳ tầng nào cũng bị giới hạn trong cell đó.",
      },
      {
        question: "Phân bổ khách hàng vào cell theo tiêu chí nào?",
        answer: "Thường theo tenant hay tài khoản, có thể kết hợp vùng địa lý (để dữ liệu nằm đúng vùng theo quy định). Khách hàng lớn hay nhạy cảm có thể có cell riêng. Cần cân bằng tải giữa các cell và có cơ chế di chuyển khi một cell quá tải.",
      },
      {
        question: "Deploy theo cell giúp giảm rủi ro thế nào?",
        answer: "Deploy lần lượt từng cell (bắt đầu từ cell ít quan trọng hay cell nội bộ), theo dõi các chỉ số, và dừng lại khi có bất thường. Một lỗi chỉ ảnh hưởng tới số ít khách hàng trong cell đầu tiên, thay vì toàn bộ người dùng.",
      },
    ],
  },
]);
