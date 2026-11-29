// Java & Spring — thứ tự học: ngôn ngữ → collections → JVM → concurrency → Spring → JPA → production.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Java core ----------
  {
    id: "java-middle-06",
    level: "middle",
    section: "Java core",
    topics: ["equals", "hashcode"],
    question: "Vì sao override equals() thì bắt buộc override hashCode()? Phân biệt so sánh tham chiếu (==) với so sánh giá trị (equals), và các bẫy với String, Integer cache, BigDecimal.",
    answer: "Hợp đồng của Object yêu cầu: a.equals(b) thì a.hashCode() == b.hashCode(). HashMap và HashSet tìm bucket bằng hashCode trước rồi mới gọi equals. Nếu hashCode không nhất quán, hai object bằng nhau rơi vào hai bucket khác nhau, và map không tìm thấy key.",
    explanation: [
      "Ví dụ: class Money override equals theo amount và currency nhưng giữ hashCode mặc định (dựa trên identity). Gọi set.add(new Money(10, VND)) rồi set.contains(new Money(10, VND)) sẽ trả về false, và set chứa nhiều bản 'trùng'. Lỗi này không báo exception nên rất khó thấy.",
      "Chiều ngược lại thì không bắt buộc: hai object khác nhau có thể trùng hashCode (collision), chỉ làm chậm chứ không sai. Các trường dùng trong equals và hashCode phải giống nhau và không nên thay đổi khi object đang nằm trong một HashSet. Đổi field xong thì object 'lạc' khỏi bucket cũ.",
      "Trong Java hiện đại, record tự sinh equals, hashCode và toString theo mọi component. Đó là cách an toàn nhất cho value object. Với class thường, dùng Objects.equals và Objects.hash, hoặc để IDE sinh code.",
      "== so sánh tham chiếu (cùng object hay không), equals() so sánh nội dung theo định nghĩa của class. Literal String được intern nên \"abc\" == \"abc\" thường ra true, tạo ảo giác rằng == dùng được, nhưng chuỗi tạo lúc runtime là object mới. Integer cache các giá trị từ -128 tới 127, nên Integer a = 100, b = 100 thì a == b là true, nhưng với 1000 thì false. Luôn dùng equals hay Objects.equals cho kiểu đối tượng.",
    ],
    example: String.raw`public final class Money {
  private final long amount;
  private final String currency;
  @Override public boolean equals(Object o) {
    return o instanceof Money m && amount == m.amount && currency.equals(m.currency);
  }
  @Override public int hashCode() { return Objects.hash(amount, currency); }
}`,
    followUps: [
      {
        question: "Vì sao so sánh String bằng == là sai, và vì sao String được thiết kế bất biến?",
        answer: "== chỉ đúng khi hai biến cùng trỏ tới một object (như literal được intern), còn chuỗi đọc từ request hay nối chuỗi là object mới. String bất biến để chia sẻ an toàn qua string pool, làm key HashMap ổn định, cache được hashCode, và an toàn khi dùng chung giữa các thread.",
      },
      {
        question: "new BigDecimal(\"1.0\").equals(new BigDecimal(\"1.00\")) trả về gì?",
        answer: "false, vì equals của BigDecimal so sánh cả scale. Dùng compareTo(...) == 0 để so sánh giá trị. Đây cũng là lý do BigDecimal làm key của HashMap hay HashSet có thể gây bất ngờ.",
      },
      {
        question: "Một object thay đổi field dùng trong hashCode sau khi đã thêm vào HashSet thì sao?",
        answer: "Object nằm ở bucket tính theo hashCode cũ, nên contains hay remove với hashCode mới không tìm thấy nó, dù nó vẫn nằm trong set. Key của HashMap và phần tử HashSet nên là bất biến.",
      },
      {
        question: "Vì sao không nên dùng getClass() khi so sánh trong equals của class có thể bị kế thừa hay proxy?",
        answer: "getClass() khác nhau giữa class gốc và subclass (kể cả proxy của Hibernate), nên hai object đáng ra bằng nhau lại khác. instanceof cho phép subclass bằng class cha, nhưng dễ phá tính đối xứng. Với value object, đánh dấu class final hay dùng record để tránh vấn đề.",
      },
    ],
  },
  {
    id: "java-middle-13",
    level: "middle",
    section: "Java core",
    topics: ["immutability", "concurrency"],
    question: "Immutability giúp gì cho code, đặc biệt trong môi trường concurrency?",
    answer: "Object bất biến không thay đổi sau khi tạo, nên chia sẻ giữa các thread không cần lock, không có race condition, và dễ suy luận hơn. Nếu được khởi tạo đúng (field final), Java Memory Model còn đảm bảo thread khác thấy đầy đủ giá trị.",
    explanation: [
      "Phần lớn bug concurrency đến từ trạng thái dùng chung có thể thay đổi. Khi object bất biến, 'thay đổi' nghĩa là tạo object mới rồi thay tham chiếu, có thể dùng AtomicReference hoặc volatile. Không bao giờ có trạng thái nửa vời.",
      "Cách làm đúng: class final, field private final, không có setter, và sao chép phòng thủ các collection hay object có thể thay đổi khi nhận vào và khi trả ra (List.copyOf). Một field final kiểu ArrayList vẫn sửa được nội dung, tức là chỉ bất biến ở bề ngoài.",
      "Cái giá là tạo thêm object. Với JVM hiện đại, object ngắn hạn rất rẻ nhờ thread-local allocation và young-gen GC. Chỉ tối ưu ngược lại khi profiler cho thấy allocation thực sự là bottleneck.",
    ],
    followUps: [
      {
        question: "Vì sao field final kiểu List chưa đủ để class bất biến?",
        answer: "final chỉ ngăn gán lại tham chiếu, nội dung list vẫn sửa được qua getter trả về chính list đó. Cần sao chép khi nhận vào và trả ra (List.copyOf), hay trả về view không sửa được.",
      },
      {
        question: "Collections.unmodifiableList khác List.copyOf thế nào?",
        answer: "unmodifiableList là view chỉ đọc bọc list gốc, nên list gốc thay đổi thì view cũng thấy thay đổi. List.copyOf tạo bản sao bất biến thật, độc lập với list gốc (và không chấp nhận null).",
      },
      {
        question: "Builder pattern giúp gì khi tạo object bất biến nhiều field?",
        answer: "Tránh constructor dài nhiều tham số dễ truyền nhầm thứ tự, cho phép field tùy chọn có giá trị mặc định, và validate toàn bộ trước khi tạo object bất biến cuối cùng. Record kèm builder (thư viện hay tự viết) là cách phổ biến.",
      },
    ],
  },
  {
    id: "java-middle-17",
    level: "middle",
    section: "Java core",
    topics: ["exceptions", "checked-exception"],
    question: "Thiết kế xử lý exception trong Java: checked và unchecked dùng khi nào, bọc exception thế nào để không mất nguyên nhân, và try-with-resources giải quyết vấn đề gì so với try/finally?",
    answer: "Checked exception (kế thừa Exception, không phải RuntimeException) bắt buộc phải catch hoặc khai báo throws. Unchecked thì không. Dùng checked cho lỗi có thể khôi phục mà caller nên xử lý, dùng unchecked cho lỗi lập trình hoặc lỗi caller không làm gì được.",
    explanation: [
      "Ví dụ checked: file không tồn tại thì có thể hỏi người dùng đường dẫn khác. Ví dụ unchecked: NullPointerException hay IllegalArgumentException do truyền sai tham số. Retry không giúp gì, phải sửa code.",
      "Thực tế nhiều codebase (và Spring) ưu tiên unchecked, vì checked exception lan khắp chữ ký method, không dùng tốt với lambda và Stream, và hay dẫn tới catch rồi nuốt lỗi. Spring bọc SQLException thành DataAccessException (unchecked) với phân loại rõ ràng.",
      "Khi bọc exception, luôn truyền cause: new OrderException(\"...\", e). Nếu không, stack trace gốc bị mất. Định nghĩa exception theo ngữ nghĩa domain (OrderNotFoundException), không theo công nghệ, để tầng trên ánh xạ sang HTTP status phù hợp.",
      "try-with-resources tự gọi close() cho mọi resource implements AutoCloseable, theo thứ tự ngược với khi mở, kể cả khi có exception. Exception phát sinh lúc close không che mất exception chính mà được gắn vào dưới dạng suppressed (getSuppressed()). Với try/finally viết tay, lỗi trong finally đè lên lỗi gốc, và mở nhiều resource phải lồng nhiều try.",
    ],
    followUps: [
      {
        question: "Những resource nào hay bị quên đóng và hậu quả là gì?",
        answer: "Connection, PreparedStatement, ResultSet của JDBC, InputStream, response body của HTTP client, và Stream từ Files.lines() (stream này giữ file handle). Hậu quả: connection pool cạn dần, hết file descriptor, request treo, thường chỉ lộ ra sau vài giờ chạy tải.",
      },
      {
        question: "Có nên định nghĩa exception theo công nghệ (DatabaseException) hay theo nghiệp vụ (OrderNotFoundException)?",
        answer: "Theo nghiệp vụ cho những gì caller cần xử lý khác nhau, vì tầng trên ánh xạ được sang HTTP status hay hành động cụ thể. Lỗi kỹ thuật không xử lý được thì để lan lên như lỗi chung, bọc kèm ngữ cảnh và cause.",
      },
      {
        question: "Tạo exception có tốn kém không, và có nên dùng exception cho luồng nghiệp vụ bình thường?",
        answer: "Tạo exception tốn chi phí chủ yếu ở việc ghi stack trace. Dùng exception cho trường hợp thường xuyên (validate thất bại hàng nghìn lần mỗi giây) làm chậm và khó đọc. Kết quả nghiệp vụ có thể dự đoán nên được biểu diễn bằng kiểu trả về (Optional, sealed result).",
      },
    ],
  },
  {
    id: "java-middle-09",
    level: "middle",
    section: "Java core",
    topics: ["exceptions", "logging", "error-handling"],
    question: "Vì sao 'catch (Exception e) { log.error(...); }' rồi đi tiếp thường là anti-pattern?",
    answer: "Vì nó nuốt lỗi: flow tiếp tục với trạng thái sai, caller tưởng thành công, transaction không rollback, và lỗi có thể bị log nhiều lần ở nhiều tầng. Chỉ nên catch khi thực sự xử lý được (retry, fallback, chuyển đổi), còn lại thì để lỗi lan lên một handler tập trung.",
    explanation: [
      "Ví dụ: catch lỗi khi lưu payment, log ra, rồi trả 200 OK. Người dùng nghĩ đã thanh toán, dữ liệu không nhất quán, và chỉ phát hiện khi đối soát. Một lỗi rõ ràng (500) luôn tốt hơn một thành công giả.",
      "Catch Exception còn bắt cả lỗi lập trình như NullPointerException, vốn nên làm hỏng request để được phát hiện sớm. Còn catch Throwable thì bắt cả OutOfMemoryError, làm tình hình tệ hơn.",
      "Nguyên tắc: log tại nơi lỗi được xử lý cuối cùng (thường là @ControllerAdvice hoặc boundary của message consumer) với đầy đủ ngữ cảnh. Các tầng giữa thì hoặc để lỗi đi qua, hoặc bọc kèm cause để thêm ngữ cảnh. Với InterruptedException, phải khôi phục cờ bằng Thread.currentThread().interrupt().",
    ],
    followUps: [
      {
        question: "Vì sao không nên vừa log vừa ném lại cùng một exception?",
        answer: "Mỗi tầng log một lần, nên cùng một lỗi xuất hiện nhiều lần trong log với stack trace lặp lại, gây nhiễu và khó đếm số lỗi thật. Hoặc xử lý và log, hoặc bọc thêm ngữ cảnh rồi ném lên, để handler cuối cùng log một lần.",
      },
      {
        question: "Xử lý InterruptedException thế nào cho đúng?",
        answer: "Không nuốt nó: khôi phục cờ ngắt bằng Thread.currentThread().interrupt() rồi thoát hay ném lên, để code phía trên (executor đang shutdown) biết thread đã được yêu cầu dừng.",
      },
      {
        question: "@ControllerAdvice nên ánh xạ exception thế nào?",
        answer: "Lỗi nghiệp vụ dự đoán được (không tìm thấy, xung đột, validate) thành 4xx với thông báo rõ ràng theo định dạng chuẩn (RFC 9457 Problem Details), lỗi không lường trước thành 500 với thông báo chung và log đầy đủ kèm trace id, không lộ stack trace cho client.",
      },
    ],
  },
  {
    id: "java-middle-18",
    level: "middle",
    section: "Java core",
    topics: ["streams", "performance"],
    question: "Stream API có luôn nhanh hơn vòng lặp không? parallelStream() có nên dùng mặc định?",
    answer: "Không. Stream chủ yếu giúp code dễ đọc. Hiệu năng tương đương hoặc chậm hơn một chút so với vòng lặp. parallelStream dùng chung ForkJoinPool.commonPool, chỉ có lợi với dữ liệu lớn, tác vụ CPU-bound, không có side effect, và dễ chia nhỏ. Không nên dùng mặc định.",
    explanation: [
      "Với vài trăm phần tử, chi phí tạo pipeline và lambda chiếm phần đáng kể. Chọn cách nào dễ đọc hơn. Tối ưu chỉ quan trọng trên hot path đã được profiler xác nhận.",
      "parallelStream trong web server rất nguy hiểm: mọi request chia nhau commonPool (số thread bằng số core - 1). Một tác vụ I/O chặn bên trong sẽ làm nghẽn mọi parallel stream khác trong JVM. Thứ tự và side effect (như add vào ArrayList) cũng trở thành race condition.",
      "Các bẫy khác: Stream chỉ dùng được một lần. Gọi .peek() để debug thì không có gì đảm bảo nó chạy. collect(toMap()) ném lỗi khi key trùng nếu không truyền merge function. Dùng sort hay distinct trên stream vô hạn sẽ treo.",
    ],
    followUps: [
      {
        question: "collect(toMap()) ném IllegalStateException khi nào?",
        answer: "Khi có hai phần tử cho cùng một key mà không truyền merge function. Hãy truyền hàm gộp (toMap(k, v, (a, b) -> a)) hay dùng groupingBy khi một key có thể có nhiều giá trị.",
      },
      {
        question: "Stream có lazy không, và điều đó ảnh hưởng gì?",
        answer: "Các thao tác trung gian (filter, map) chỉ chạy khi có thao tác kết thúc (collect, forEach). Vì vậy peek() để debug có thể không chạy, và các thao tác ngắn mạch (findFirst, limit) có thể dừng sớm mà không xử lý hết phần tử.",
      },
      {
        question: "Khi nào parallelStream thực sự có lợi?",
        answer: "Với tập dữ liệu lớn (hàng trăm nghìn phần tử trở lên), tác vụ thuần CPU, không có I/O hay chặn, không có side effect, và nguồn dữ liệu chia nhỏ hiệu quả (ArrayList, mảng, không phải LinkedList). Trong web server thì nên dùng executor riêng thay vì commonPool.",
      },
    ],
  },
  {
    id: "java-middle-26",
    level: "middle",
    section: "Java core",
    topics: ["generics", "type-erasure", "pecs"],
    question: "Type erasure trong generics là gì? Quy tắc PECS (? extends / ? super) dùng khi nào?",
    answer: "Thông tin kiểu generic bị xóa sau khi biên dịch: List<String> và List<Integer> đều chỉ là List lúc runtime. PECS (Producer Extends, Consumer Super): dùng ? extends T khi chỉ đọc T ra, dùng ? super T khi chỉ ghi T vào.",
    explanation: [
      "Hệ quả của erasure: không thể viết new T(), instanceof List<String>, hay overload method chỉ khác tham số generic. Framework như Jackson và Spring phải dùng 'type token' (TypeReference, ParameterizedTypeReference) để giữ thông tin kiểu khi deserialize List<User>.",
      "List<Integer> không phải là List<Number>, vì nếu được thì bạn có thể add một Double vào list Integer. Vì vậy method double sum(List<? extends Number>) nhận được mọi list số (producer), còn void fill(List<? super Integer>) nhận được List<Integer>, List<Number>, List<Object> (consumer).",
      "Ví dụ trong JDK: Collections.copy(List<? super T> dest, List<? extends T> src). Khi viết API thư viện, áp dụng PECS giúp caller linh hoạt hơn. Trong code nghiệp vụ, kiểu cụ thể thường là đủ.",
    ],
    followUps: [
      {
        question: "Vì sao Jackson cần TypeReference để deserialize List<User>?",
        answer: "Do type erasure, List<User>.class không tồn tại lúc runtime, chỉ có List. TypeReference là một subclass vô danh giữ lại thông tin kiểu generic trong chữ ký class, nên Jackson đọc được User là kiểu phần tử.",
      },
      {
        question: "Raw type (List không có tham số kiểu) nguy hiểm thế nào?",
        answer: "Tắt kiểm tra kiểu của compiler, cho phép thêm phần tử sai kiểu, và lỗi chỉ lộ ra lúc runtime bằng ClassCastException ở chỗ đọc, cách xa chỗ gây lỗi. Chỉ còn tồn tại để tương thích code cũ.",
      },
      {
        question: "Bounded type parameter <T extends Comparable<? super T>> nghĩa là gì?",
        answer: "T phải so sánh được với chính nó hay với một kiểu cha của nó. ? super T cho phép dùng với class kế thừa phương thức compareTo từ class cha (ví dụ java.sql.Timestamp kế thừa từ Date).",
      },
    ],
  },
  {
    id: "java-middle-27",
    level: "middle",
    section: "Java core",
    topics: ["record", "sealed", "modern-java"],
    question: "record và sealed interface (Java 17+) giúp gì trong thiết kế domain?",
    answer: "record khai báo ngắn gọn một value object bất biến, tự sinh constructor, accessor, equals, hashCode và toString. sealed giới hạn tập class con được phép, nên compiler kiểm tra được switch đã xử lý đủ mọi trường hợp chưa.",
    explanation: [
      "record phù hợp cho DTO, command, event, và value object như Money hay Email. Có thể thêm validation trong compact constructor. Lưu ý record chỉ bất biến nông: field kiểu List vẫn có thể bị sửa nếu không sao chép bằng List.copyOf.",
      "sealed interface PaymentResult permits Success, Declined, Error kết hợp với pattern matching cho switch (Java 21) biến kết quả nghiệp vụ thành một kiểu đóng. Thêm một trường hợp mới thì mọi switch chưa xử lý sẽ lỗi biên dịch, thay vì lọt thành bug lúc runtime.",
      "Cách này thay thế được việc dùng exception cho luồng nghiệp vụ 'bình thường' (thẻ bị từ chối không phải sự cố hệ thống), và làm rõ mọi kết quả có thể xảy ra ngay trong kiểu dữ liệu.",
    ],
    example: String.raw`sealed interface PaymentResult permits Success, Declined {}
record Success(String txId) implements PaymentResult {}
record Declined(String reason) implements PaymentResult {}

String message(PaymentResult r) {
  return switch (r) {
    case Success s -> "OK " + s.txId();
    case Declined d -> "Từ chối: " + d.reason();
  }; // thiếu case => lỗi biên dịch
}`,
    followUps: [
      {
        question: "Optional nên dùng thế nào cho đúng?",
        answer: "Làm kiểu trả về cho method có thể không có kết quả (findById), để buộc caller xử lý trường hợp rỗng. Không dùng làm field, tham số method hay phần tử collection, không trả null cho kiểu Optional, và dùng orElseGet thay orElse khi tạo giá trị mặc định tốn kém (orElse luôn tính giá trị kể cả khi có kết quả).",
      },
      {
        question: "Record có giới hạn gì?",
        answer: "Field luôn final, không kế thừa được class khác (đã kế thừa Record), không thêm field instance ngoài component. Bất biến chỉ ở mức nông, field kiểu List vẫn sửa được nếu không copy trong compact constructor. Không hợp làm JPA entity vì entity cần thay đổi trạng thái và có proxy.",
      },
      {
        question: "Pattern matching cho switch kết hợp sealed interface giúp gì khi thêm trường hợp mới?",
        answer: "Compiler biết toàn bộ các lớp con được phép, nên switch không có default sẽ báo lỗi biên dịch khi thiếu một trường hợp. Thêm lớp con mới buộc mọi nơi xử lý phải được cập nhật, thay vì lọt vào nhánh default một cách âm thầm.",
      },
    ],
  },

  // ---------- 2. Collections ----------
  {
    id: "java-middle-28",
    level: "middle",
    section: "Collections",
    topics: ["hashmap", "internals"],
    question: "HashMap hoạt động bên trong thế nào (băm, bucket, treeify, resize)? Từ đó giải thích cách chọn collection phù hợp: ArrayList hay LinkedList, HashMap hay TreeMap hay LinkedHashMap, và vì sao xảy ra ConcurrentModificationException.",
    answer: "HashMap là mảng bucket. Key được băm (hashCode trộn thêm các bit cao) để chọn bucket. Các key trùng bucket nối thành danh sách liên kết, và khi một bucket dài quá 8 phần tử (với bảng ≥ 64) thì chuyển thành cây đỏ-đen. Khi số phần tử vượt capacity × load factor (0,75), mảng tăng gấp đôi và rehash.",
    explanation: [
      "Truy cập trung bình là O(1) khi hashCode phân phối tốt. Nếu hashCode tệ, như luôn trả về hằng số, mọi key dồn vào một bucket và hiệu năng thoái hóa thành O(n), hoặc O(log n) sau khi treeify.",
      "Resize tốn kém vì phải phân bổ lại mọi phần tử. Nếu biết trước số phần tử, khởi tạo với capacity phù hợp: new HashMap<>(n * 4 / 3 + 1), hoặc HashMap.newHashMap(n) từ Java 19.",
      "HashMap cho phép một key null và nhiều value null. Thứ tự duyệt không được đảm bảo và có thể đổi sau resize. Cần giữ thứ tự chèn thì dùng LinkedHashMap, cần sắp xếp theo key thì dùng TreeMap.",
      "Chọn collection theo thao tác chính: ArrayList cho hầu hết danh sách (mảng liên tục, thân thiện CPU cache), ArrayDeque cho hàng đợi hay stack, HashMap cho tra cứu theo khóa, LinkedHashMap khi cần giữ thứ tự chèn (hay làm LRU cache với accessOrder), TreeMap khi cần sắp xếp theo khóa hay truy vấn khoảng (subMap, ceilingKey), EnumMap và EnumSet cho khóa kiểu enum.",
    ],
    followUps: [
      {
        question: "Vì sao gần như luôn chọn ArrayList thay vì LinkedList?",
        answer: "ArrayList dùng mảng liên tục nên duyệt nhanh nhờ CPU cache và prefetch. LinkedList tốn 24 tới 32 byte overhead mỗi node, rải rác trên heap. 'Chèn giữa danh sách O(1)' chỉ đúng khi đã đứng sẵn ở vị trí đó, mà tìm vị trí đã là O(n), trong khi System.arraycopy của ArrayList rất nhanh. Cần hàng đợi hai đầu thì dùng ArrayDeque.",
      },
      {
        question: "ConcurrentModificationException xảy ra khi nào và tránh ra sao?",
        answer: "Khi collection bị sửa cấu trúc (thêm, xóa) trong lúc duyệt bằng iterator hay for-each, kể cả trong cùng một thread, vì iterator fail-fast so sánh modCount. Dùng removeIf, iterator.remove(), hay duyệt trên bản sao. Đây không phải cơ chế đồng bộ đa luồng.",
      },
      {
        question: "Làm LRU cache đơn giản bằng LinkedHashMap thế nào?",
        answer: "Tạo LinkedHashMap với accessOrder = true và override removeEldestEntry để trả về true khi size vượt giới hạn. Không thread-safe. Trong ứng dụng thật nên dùng Caffeine, có giới hạn kích thước, TTL và hiệu năng tốt khi đồng thời.",
      },
      {
        question: "Khởi tạo HashMap với capacity bao nhiêu để không phải resize?",
        answer: "Capacity phải lớn hơn số phần tử chia cho load factor 0,75, tức khoảng n * 4 / 3 + 1. Từ Java 19 có HashMap.newHashMap(n) tính sẵn. new HashMap<>(n) với n là số phần tử vẫn sẽ resize khi vượt 75%.",
      },
    ],
  },
  {
    id: "java-middle-05",
    level: "middle",
    section: "Collections",
    topics: ["hashmap", "concurrenthashmap", "thread-safety"],
    question: "HashMap có thread-safe không? Nên dùng gì khi nhiều thread cùng đọc ghi?",
    answer: "Không. Ghi đồng thời có thể làm mất dữ liệu, làm hỏng cấu trúc bên trong, hoặc (trước Java 8) gây vòng lặp vô hạn khi resize. Hãy dùng ConcurrentHashMap, và dùng các thao tác nguyên tử của nó (computeIfAbsent, merge) thay vì get rồi put.",
    explanation: [
      "ConcurrentHashMap cho phép đọc không khóa và khóa ở mức bucket khi ghi, nên mở rộng tốt hơn nhiều so với Collections.synchronizedMap, vốn khóa toàn bộ map cho mỗi thao tác.",
      "Bẫy quan trọng: dùng map thread-safe không có nghĩa logic là thread-safe. if (!map.containsKey(k)) map.put(k, v) vẫn là race condition giữa hai lệnh. Phải viết map.putIfAbsent(k, v) hoặc computeIfAbsent(k, key -> create()). Bộ đếm thì dùng map.merge(k, 1L, Long::sum).",
      "Hàm truyền vào computeIfAbsent nên ngắn và không sửa chính map đó, vì nó chạy trong lúc giữ lock của bucket. Gọi network bên trong sẽ chặn các thread khác cùng bucket, và sửa map đệ quy có thể ném IllegalStateException.",
    ],
    example: String.raw`ConcurrentMap<String, LongAdder> hits = new ConcurrentHashMap<>();
hits.computeIfAbsent(path, k -> new LongAdder()).increment();`,
    followUps: [
      {
        question: "LongAdder khác AtomicLong thế nào và khi nào dùng?",
        answer: "AtomicLong dùng một biến với CAS, nhiều thread cùng tăng thì tranh chấp và retry liên tục. LongAdder chia thành nhiều ô cho các thread khác nhau rồi cộng khi đọc, nên tăng rất nhanh dưới tranh chấp cao, đổi lại đọc tổng chậm hơn và không nguyên tử với các thao tác khác. Hợp với counter metric.",
      },
      {
        question: "CopyOnWriteArrayList dùng khi nào?",
        answer: "Khi đọc rất nhiều và ghi rất hiếm (danh sách listener, cấu hình). Mỗi lần ghi sao chép cả mảng nên ghi đắt, nhưng đọc và duyệt không cần khóa và không bao giờ ném ConcurrentModificationException.",
      },
      {
        question: "Collections.synchronizedMap khác ConcurrentHashMap thế nào?",
        answer: "synchronizedMap khóa cả map cho mọi thao tác, kể cả đọc, nên mở rộng kém, và duyệt vẫn phải tự khóa thủ công. ConcurrentHashMap cho đọc không khóa, khóa theo bucket khi ghi, có thao tác nguyên tử (compute, merge), và iterator weakly consistent.",
      },
    ],
  },

  // ---------- 3. JVM memory & GC ----------
  {
    id: "java-middle-02",
    level: "middle",
    section: "JVM memory & GC",
    topics: ["gc", "jvm", "latency"],
    question: "Bộ nhớ của JVM được tổ chức thế nào (heap, stack, metaspace, vùng ngoài heap)? Khi thấy GC pause cao, bạn điều tra theo trình tự nào?",
    answer: "Bật và đọc GC log (-Xlog:gc*) để biết loại GC, tần suất, thời gian pause, và heap sau mỗi lần GC. Xác định vấn đề là tốc độ cấp phát quá cao, heap quá nhỏ, object sống lâu tràn sang old gen, hay leak. Chỉ chỉnh tham số sau khi đã có bằng chứng.",
    explanation: [
      "Các mẫu thường gặp: young GC rất dày là do tốc độ cấp phát cao, nên tìm hot spot tạo object (JFR allocation profiling). Heap sau mỗi lần full GC tăng dần theo thời gian là dấu hiệu leak. Old gen đầy nhanh sau khi tải tăng có thể do cache không giới hạn.",
      "Java Flight Recorder (JFR) gần như không ảnh hưởng hiệu năng, nên có thể bật trên production để xem allocation theo stack trace, lock contention, và GC pause chi tiết. GC log thì đưa vào công cụ phân tích như GCeasy hay GCViewer.",
      "Đừng bắt đầu bằng việc thử các flag GC ngẫu nhiên. Tăng heap thường chỉ trì hoãn vấn đề nếu có leak. Giảm allocation trong code (tránh boxing, tái sử dụng buffer, tránh tạo String không cần thiết) thường hiệu quả hơn mọi tham số.",
      "Mỗi thread có stack riêng chứa các frame lời gọi, biến local kiểu nguyên thủy và tham chiếu, tự giải phóng khi method kết thúc. Heap dùng chung cho mọi thread, chứa object, do GC quản lý và thường chia thành young và old generation. Metaspace chứa metadata của class, nằm ngoài heap. Còn có direct buffer, code cache, thread stack, đều là bộ nhớ native. StackOverflowError do đệ quy quá sâu, OutOfMemoryError: Java heap space do heap đầy mà GC không thu hồi được.",
    ],
    followUps: [
      {
        question: "Một tham chiếu nằm trên stack nhưng object nằm ở đâu, và vì sao điều này quan trọng với concurrency?",
        answer: "Object nằm trên heap, dùng chung cho mọi thread. Hai thread giữ tham chiếu tới cùng một object trên heap là nguồn gốc của race condition. Biến local thuần túy không bị chia sẻ ra ngoài thì luôn an toàn.",
      },
      {
        question: "Escape analysis là gì?",
        answer: "JIT phân tích object có 'thoát' ra khỏi method không. Nếu không, nó có thể loại bỏ việc cấp phát trên heap (scalar replacement) hay bỏ khóa không cần thiết. Đây là tối ưu tự động của JVM, giải thích vì sao object ngắn hạn thường rất rẻ.",
      },
      {
        question: "Đọc GC log thấy young GC rất dày nhưng mỗi lần ngắn, nên làm gì?",
        answer: "Tốc độ cấp phát đang cao. Dùng JFR allocation profiling để tìm hot spot tạo object (boxing, String tạm, JSON), giảm cấp phát ở đó. Có thể tăng young generation nếu pause không phải vấn đề, nhưng giảm cấp phát luôn là cách bền vững hơn.",
      },
    ],
  },
  {
    id: "java-senior-02",
    level: "senior",
    section: "JVM memory & GC",
    topics: ["gc", "zgc", "g1", "latency"],
    question: "Khi nào chọn low-latency GC (ZGC, Shenandoah) thay vì G1 hoặc Parallel GC?",
    answer: "Khi tail latency (p99, p999) là yêu cầu quan trọng và heap lớn, vì ZGC giữ pause dưới mili giây bất kể kích thước heap. Đổi lại, nó tốn thêm CPU và bộ nhớ. Parallel GC tối ưu throughput cho batch job. G1 là mặc định cân bằng cho phần lớn dịch vụ.",
    explanation: [
      "Parallel GC dừng hẳn ứng dụng để thu gom bằng nhiều thread. Tổng thời gian GC thấp nhất, nhưng mỗi lần pause có thể dài hàng trăm mili giây tới vài giây với heap lớn. Phù hợp với ETL hay batch, nơi chỉ tổng thời gian chạy là quan trọng.",
      "ZGC (generational từ JDK 21) làm phần lớn công việc đồng thời với ứng dụng. Cái giá: dùng thêm CPU cho các thread GC chạy nền, cần headroom bộ nhớ, và nếu tốc độ cấp phát vượt khả năng thu gom thì ứng dụng bị ép chờ (allocation stall).",
      "Quyết định bằng số liệu: chạy load test với tải đại diện, so sánh p99 latency, throughput, và CPU sử dụng giữa các GC. Với container nhỏ (1–2 vCPU), chi phí GC đồng thời có thể làm hại nhiều hơn lợi.",
    ],
    followUps: [
      {
        question: "Allocation stall của ZGC là gì?",
        answer: "Khi ứng dụng cấp phát nhanh hơn tốc độ GC thu hồi đồng thời, heap gần đầy và thread cấp phát phải chờ GC giải phóng bộ nhớ, gây độ trễ tương tự pause. Cần thêm headroom heap, thêm thread cho GC, hay giảm tốc độ cấp phát.",
      },
      {
        question: "Vì sao không nên đặt -Xms nhỏ hơn -Xmx trên server?",
        answer: "Heap tăng dần đòi hỏi GC phải thay đổi kích thước và có thể gây full GC hay pause khi mở rộng. Trên server có tài nguyên cố định, đặt bằng nhau cho hành vi dự đoán được và tránh chi phí thay đổi kích thước, kèm AlwaysPreTouch nếu muốn cấp phát trang trước.",
      },
      {
        question: "G1 có những tham số nào đáng chỉnh?",
        answer: "MaxGCPauseMillis (mục tiêu pause, mặc định 200ms), kích thước heap, và đôi khi InitiatingHeapOccupancyPercent. Thường nên bắt đầu với mặc định, đặt heap đúng, rồi chỉ chỉnh khi GC log cho thấy vấn đề cụ thể.",
      },
    ],
  },
  {
    id: "java-senior-01",
    level: "senior",
    section: "JVM memory & GC",
    topics: ["jvm", "memory-leak", "profiling"],
    question: "Làm sao phân biệt memory leak với một cache hợp lệ trong Java?",
    answer: "Cache hợp lệ có giới hạn kích thước, có chính sách loại bỏ (TTL, LRU), và heap ổn định quanh một mức sau GC. Leak làm lượng heap còn sống sau GC tăng không ngừng theo thời gian hoặc theo số request. Xác nhận bằng heap dump và phân tích dominator tree.",
    explanation: [
      "Quan sát 'heap after GC' (live set) chứ không phải heap tổng. Heap tổng dao động lên xuống là bình thường. Live set tăng tuyến tính qua nhiều giờ, và full GC không kéo xuống được, là dấu hiệu leak.",
      "Lấy heap dump bằng jcmd <pid> GC.heap_dump, hoặc tự động khi OOM với -XX:+HeapDumpOnOutOfMemoryError. Mở bằng Eclipse MAT, xem dominator tree và đường dẫn tới GC root để biết ai đang giữ tham chiếu. Thường gặp: static Map không giới hạn, listener không gỡ, ThreadLocal trong thread pool, cache theo key không giới hạn như user id hay URL.",
      "Phòng ngừa: dùng thư viện cache có giới hạn như Caffeine (maximumSize, expireAfterWrite) thay vì HashMap tự chế, và theo dõi số phần tử cùng tỉ lệ hit của cache như một metric.",
    ],
    followUps: [
      {
        question: "Lấy heap dump trên production có ảnh hưởng gì?",
        answer: "JVM bị dừng trong lúc ghi dump, có thể vài giây tới vài chục giây với heap lớn, và file dump bằng kích thước heap (chứa dữ liệu nhạy cảm). Nên lấy trên một instance đã được gỡ khỏi load balancer, và bảo vệ file dump như dữ liệu production.",
      },
      {
        question: "Shallow size và retained size trong Eclipse MAT khác nhau thế nào?",
        answer: "Shallow size là bộ nhớ của chính object. Retained size là tổng bộ nhớ sẽ được giải phóng nếu object đó bị thu hồi (gồm mọi thứ chỉ nó giữ). Dominator tree sắp theo retained size giúp tìm object đang giữ nhiều bộ nhớ nhất.",
      },
      {
        question: "ThreadLocal gây memory leak trong thread pool thế nào?",
        answer: "Thread trong pool sống mãi, nên giá trị ThreadLocal không được remove() sẽ tồn tại vĩnh viễn và giữ mọi object nó tham chiếu. Trong application server còn có thể giữ cả classloader của ứng dụng đã redeploy.",
      },
    ],
  },
  {
    id: "java-senior-17",
    level: "senior",
    section: "JVM memory & GC",
    topics: ["jvm", "metaspace", "classloader"],
    question: "Metaspace tăng liên tục thường gợi ý điều gì?",
    answer: "Có class được tạo hoặc nạp liên tục mà không được giải phóng. Thường do sinh class động (proxy, lambda, bytecode generation, script engine) hoặc classloader bị giữ lại (hot redeploy, plugin), khiến mọi class của nó không được thu hồi.",
    explanation: [
      "Metaspace chứa metadata của class và nằm ngoài heap. Một class chỉ được thu hồi khi classloader của nó không còn ai tham chiếu. Chỉ một tham chiếu sót lại, ví dụ ThreadLocal hay driver JDBC đã đăng ký, cũng giữ cả classloader cùng hàng nghìn class.",
      "Nguyên nhân thực tế: tạo mới một Groovy/Nashorn script engine hoặc JAXBContext cho mỗi request, thư viện sinh proxy theo từng instance thay vì cache theo class, hay redeploy nhiều lần trên cùng một application server.",
      "Điều tra: jcmd <pid> VM.metaspace và VM.classloader_stats, theo dõi số class đã nạp theo thời gian (jstat -class). Đặt -XX:MaxMetaspaceSize để lỗi lộ ra sớm với thông báo rõ ràng, thay vì ăn dần bộ nhớ native cho tới khi container bị kill.",
    ],
    followUps: [
      {
        question: "Lambda có tạo class mới liên tục không?",
        answer: "Không, mỗi biểu thức lambda trong code chỉ tạo một class ẩn khi được dùng lần đầu (qua invokedynamic) rồi tái sử dụng. Vấn đề metaspace thường đến từ sinh class động theo dữ liệu (proxy mỗi instance, script compile mỗi request).",
      },
      {
        question: "Đặt MaxMetaspaceSize có lợi gì?",
        answer: "Mặc định metaspace không giới hạn, nên leak class ăn dần bộ nhớ native cho tới khi container bị OOMKilled mà không có thông báo rõ ràng. Đặt giới hạn khiến JVM ném OutOfMemoryError: Metaspace sớm, có heap dump và thông báo dễ chẩn đoán.",
      },
      {
        question: "Hot redeploy trên application server gây leak classloader thế nào?",
        answer: "Classloader cũ chỉ được thu hồi khi không còn tham chiếu nào. JDBC driver đã đăng ký với DriverManager, thread do ứng dụng tạo chưa dừng, ThreadLocal, hay shutdown hook đều giữ classloader cũ cùng hàng nghìn class của nó.",
      },
    ],
  },
  {
    id: "java-senior-15",
    level: "senior",
    section: "JVM memory & GC",
    topics: ["jvm", "container", "oomkilled"],
    question: "Pod Java bị OOMKilled. Bạn thu thập gì trước khi chỉnh heap?",
    answer: "OOMKilled nghĩa là toàn bộ process vượt memory limit của container, chứ không phải heap đầy. Cần đo tổng bộ nhớ: heap, metaspace, thread stack, direct buffer, code cache, native memory. Dùng Native Memory Tracking, kiểm tra cấu hình heap so với limit, và xem metric bộ nhớ theo thời gian.",
    explanation: [
      "Lỗi phổ biến: đặt -Xmx bằng đúng memory limit. JVM còn cần bộ nhớ ngoài heap, thường thêm 25–50%. Netty hay gRPC dùng nhiều direct buffer, và 500 thread × 1MB stack là 500MB. Nên dùng -XX:MaxRAMPercentage=70–75 để JVM tự tính theo limit của container.",
      "Bật -XX:NativeMemoryTracking=summary rồi chạy jcmd <pid> VM.native_memory summary để thấy phân bổ từng vùng. Nếu heap không đầy mà RSS vẫn tăng thì nghi direct memory, thư viện native, hoặc phân mảnh của malloc (thử đặt MALLOC_ARENA_MAX).",
      "Phân biệt rõ: OutOfMemoryError trong log Java nghĩa là JVM tự phát hiện và đã có heap dump nếu bật flag. Còn exit code 137 kèm reason OOMKilled là kernel giết process, không để lại dump. Thêm metric RSS của container và cảnh báo khi đạt khoảng 85% limit.",
    ],
    followUps: [
      {
        question: "Vì sao heap không đầy mà RSS của process vẫn tăng dần?",
        answer: "Có thể do direct buffer (Netty, NIO), thread stack tăng theo số thread, metaspace, code cache, thư viện native, hay phân mảnh của glibc malloc với nhiều arena. Native Memory Tracking cho biết vùng nào tăng. Đặt MALLOC_ARENA_MAX hay dùng jemalloc có thể giảm phân mảnh.",
      },
      {
        question: "MaxRAMPercentage nên đặt bao nhiêu?",
        answer: "Thường 60 tới 75% memory limit của container, phần còn lại cho metaspace, thread stack, direct memory và overhead. Ứng dụng dùng nhiều direct buffer cần để thấp hơn. Đo RSS thực tế dưới tải để điều chỉnh.",
      },
      {
        question: "Exit code 137 có luôn là OOMKilled không?",
        answer: "137 nghĩa là process nhận SIGKILL (128 + 9). Có thể do OOM killer, nhưng cũng có thể do Kubernetes giết sau khi hết grace period hay liveness probe thất bại. Xem reason trong trạng thái container (OOMKilled hay Error) để phân biệt.",
      },
    ],
  },
  {
    id: "java-senior-27",
    level: "senior",
    section: "JVM memory & GC",
    topics: ["jfr", "async-profiler", "profiling", "flame-graph"],
    question: "Profiling một ứng dụng Java trên production thế nào cho an toàn? So sánh Java Flight Recorder với async-profiler, và cách đọc flame graph để tìm nguyên nhân CPU cao, cấp phát nhiều, hay tranh chấp khóa.",
    answer: "JFR tích hợp sẵn trong JVM, chi phí rất thấp (khoảng 1%), ghi liên tục được các sự kiện CPU, cấp phát, khóa, GC, I/O, thread, và mở bằng JDK Mission Control. async-profiler lấy mẫu stack qua cơ chế của OS (perf_events), không bị safepoint bias, thấy được cả code native và kernel, và xuất flame graph trực tiếp. Flame graph: chiều ngang là tỉ lệ mẫu, nên tìm các khối rộng. Profile theo CPU, theo allocation, và theo lock là ba góc nhìn khác nhau cho ba loại vấn đề.",
    explanation: [
      "Safepoint bias: nhiều profiler cũ chỉ lấy mẫu stack khi thread ở safepoint, nên kết quả lệch về những chỗ có safepoint chứ không phải chỗ thực sự tốn CPU. async-profiler và JFR (với cách lấy mẫu riêng) tránh được vấn đề này, nên kết quả đáng tin hơn.",
      "CPU cao: tìm khối rộng ở phía trên flame graph. Thủ phạm phổ biến là serialize JSON, regex, logging quá nhiều, tính hashCode tốn kém, ngoại lệ bị ném và bắt liên tục (fillInStackTrace). Allocation profiling cho thấy chỗ tạo nhiều object, là nguyên nhân gốc của GC dày.",
      "Latency cao mà CPU thấp: dùng chế độ wall-clock (thấy cả thời gian chờ) hay profile lock (JFR JavaMonitorEnter, async-profiler -e lock) để tìm tranh chấp khóa, chờ connection pool, chờ I/O. Kết hợp thread dump nhiều lần cách nhau vài giây để thấy thread kẹt ở đâu.",
      "Thực hành an toàn: bật JFR liên tục với cấu hình mặc định và giữ một khoảng thời gian (ring buffer), dump khi có sự cố. Chạy async-profiler theo yêu cầu trong khoảng ngắn. Lưu flame graph trước và sau mỗi tối ưu để so sánh.",
    ],
    example: String.raw`# Bật JFR liên tục, giữ 6 giờ gần nhất
java -XX:StartFlightRecording=disk=true,maxage=6h,settings=default -jar app.jar
# Dump khi cần
jcmd <pid> JFR.dump name=1 filename=/tmp/incident.jfr

# async-profiler: CPU 30 giây, xuất flame graph
asprof -d 30 -e cpu -f /tmp/cpu.html <pid>
# Allocation và lock
asprof -d 30 -e alloc -f /tmp/alloc.html <pid>
asprof -d 30 -e lock -f /tmp/lock.html <pid>`,
    followUps: [
      {
        question: "Flame graph và icicle graph khác nhau gì?",
        answer: "Cùng dữ liệu, chỉ khác hướng: flame graph có gốc ở dưới, icicle graph có gốc ở trên. Quan trọng là chiều rộng (tỉ lệ thời gian) và các frame 'phẳng' ở đỉnh, nơi CPU thực sự được tiêu tốn. Thứ tự trái phải chỉ là sắp theo tên, không phải theo thời gian.",
      },
      {
        question: "Vì sao ném và bắt exception liên tục có thể làm CPU cao?",
        answer: "Mỗi lần tạo exception, JVM ghi lại toàn bộ stack trace (fillInStackTrace) và rất tốn kém với stack sâu. Code dùng exception cho luồng thông thường (parse số thất bại trong vòng lặp) có thể tốn phần lớn CPU vào việc này.",
      },
      {
        question: "Profile ở môi trường test có phản ánh đúng production không?",
        answer: "Thường không đầy đủ: dữ liệu, mẫu truy cập, cấu hình JIT sau khi warm up, tranh chấp với tải thật đều khác. Nên có khả năng profile an toàn trên production (JFR luôn bật, async-profiler theo yêu cầu) để thấy vấn đề thật.",
      },
    ],
  },

  // ---------- 4. Concurrency ----------
  {
    id: "java-middle-03",
    level: "middle",
    section: "Concurrency",
    topics: ["volatile", "visibility", "jmm"],
    question: "volatile bảo đảm điều gì và không bảo đảm điều gì?",
    answer: "volatile bảo đảm visibility (ghi xong thì thread khác đọc thấy ngay) và ordering (không bị sắp xếp lại qua biến volatile). Nó không bảo đảm tính nguyên tử cho thao tác ghép như count++ hay check-then-act.",
    explanation: [
      "Không có volatile, thread A có thể đặt running = false nhưng thread B lặp while (running) mãi mãi, vì JIT được phép giữ giá trị trong register. volatile biến mỗi lần đọc ghi thành một điểm đồng bộ hóa bộ nhớ.",
      "count++ thực chất là đọc, cộng, ghi, tức ba bước. Hai thread có thể cùng đọc 5 rồi cùng ghi 6. Hãy dùng AtomicInteger hoặc LongAdder (cho counter có nhiều thread ghi), hoặc synchronized khi cần cập nhật nhiều biến cùng lúc.",
      "volatile phù hợp với cờ trạng thái đơn giản (shutdown flag), hay công bố một object bất biến (volatile Config config, thay cả object khi reload). Nó cũng là thành phần bắt buộc trong double-checked locking.",
    ],
    followUps: [
      {
        question: "Double-checked locking cần volatile vì sao?",
        answer: "Không có volatile, thread khác có thể thấy tham chiếu instance khác null trước khi constructor chạy xong, do việc ghi tham chiếu và ghi các field bị sắp xếp lại. volatile thiết lập happens-before giữa lần ghi và lần đọc. Cách gọn hơn là holder class idiom hay enum singleton.",
      },
      {
        question: "AtomicInteger hoạt động thế nào?",
        answer: "Dùng lệnh compare-and-swap của CPU: đọc giá trị, tính giá trị mới, CAS ghi nếu giá trị chưa bị đổi, nếu bị đổi thì thử lại. Không khóa nhưng có thể retry nhiều lần khi tranh chấp cao.",
      },
      {
        question: "volatile có đủ cho cờ dừng một thread worker không?",
        answer: "Đủ cho trường hợp đơn giản (một thread ghi, thread khác đọc trong vòng lặp). Nhưng nếu worker đang chặn ở I/O hay sleep thì nó không thấy cờ cho tới khi thoát chặn, nên thường kết hợp với interrupt() để đánh thức.",
      },
    ],
  },
  {
    id: "java-middle-31",
    level: "middle",
    section: "Concurrency",
    topics: ["synchronized", "reentrantlock", "locking"],
    question: "synchronized và ReentrantLock khác nhau thế nào? Khi nào dùng cái nào?",
    answer: "Cả hai đều là lock loại trừ lẫn nhau và reentrant. synchronized đơn giản và tự nhả lock khi rời block. ReentrantLock có thêm tryLock có timeout, lockInterruptibly, tùy chọn fairness, và nhiều Condition, nhưng phải nhớ unlock() trong finally.",
    explanation: [
      "Mặc định dùng synchronized cho critical section ngắn. Code gọn, không quên được unlock, và JVM tối ưu tốt. Từ JDK 24, synchronized cũng không còn pin virtual thread.",
      "Dùng ReentrantLock khi cần: chờ lock có giới hạn thời gian để tránh treo (tryLock(100, ms)), hủy được việc chờ khi shutdown, hay nhiều điều kiện chờ khác nhau (notFull, notEmpty trong bounded buffer). ReadWriteLock và StampedLock hợp với dữ liệu đọc nhiều ghi ít.",
      "Nguyên tắc chung cho mọi lock: giữ càng ngắn càng tốt, không gọi I/O hay code lạ (callback) khi đang giữ lock, và luôn lấy nhiều lock theo cùng một thứ tự để tránh deadlock.",
    ],
    example: String.raw`private final ReentrantLock lock = new ReentrantLock();
void update() throws InterruptedException {
  if (!lock.tryLock(200, TimeUnit.MILLISECONDS)) throw new BusyException();
  try { /* critical section */ } finally { lock.unlock(); }
}`,
    followUps: [
      {
        question: "ReadWriteLock và StampedLock dùng khi nào?",
        answer: "ReadWriteLock cho phép nhiều người đọc đồng thời, một người ghi độc quyền, hợp với dữ liệu đọc nhiều ghi ít. StampedLock thêm chế độ đọc lạc quan không khóa (kiểm tra lại sau khi đọc), nhanh hơn nhưng không reentrant và dễ dùng sai.",
      },
      {
        question: "Fair lock có nhược điểm gì?",
        answer: "Bảo đảm thread chờ lâu nhất được lấy khóa trước, tránh starvation, nhưng throughput thấp hơn đáng kể vì không cho thread vừa đến lấy khóa ngay khi khóa trống. Chỉ dùng khi starvation là vấn đề thật.",
      },
      {
        question: "Condition của ReentrantLock khác wait/notify thế nào?",
        answer: "Một lock có thể có nhiều Condition (notFull, notEmpty), đánh thức đúng nhóm thread cần thiết thay vì notifyAll đánh thức mọi thread. Cả hai đều phải kiểm tra điều kiện trong vòng lặp vì có thể bị đánh thức giả (spurious wakeup).",
      },
    ],
  },
  {
    id: "java-middle-04",
    level: "middle",
    section: "Concurrency",
    topics: ["thread-pool", "executor", "backpressure"],
    question: "Vì sao không nên dùng thread pool không giới hạn (hay queue không giới hạn) để xử lý request?",
    answer: "Khi tải vượt khả năng xử lý, pool không giới hạn tạo thread cho tới khi hết bộ nhớ, còn queue không giới hạn tích task cho tới khi OOM, với latency tăng vô hạn. Pool và queue có giới hạn buộc hệ thống từ chối sớm (backpressure) thay vì sụp đổ.",
    explanation: [
      "Executors.newCachedThreadPool() có số thread không giới hạn. Executors.newFixedThreadPool(n) có LinkedBlockingQueue không giới hạn. Cả hai đều không có điểm dừng. Mỗi thread platform tốn khoảng 1MB stack cộng chi phí context switch, nên hàng nghìn thread làm CPU bận chuyển ngữ cảnh thay vì làm việc.",
      "Queue dài nghĩa là task chờ lâu. Khi tới lượt xử lý, client có thể đã timeout và bỏ đi, nên hệ thống làm việc vô ích. Từ chối nhanh (HTTP 503 hoặc 429) cho phép client retry ở instance khác, và load balancer nhận ra instance đang quá tải.",
      "Tạo ThreadPoolExecutor tường minh với core và max size, ArrayBlockingQueue có kích thước, RejectedExecutionHandler phù hợp (AbortPolicy, hoặc CallerRunsPolicy để làm chậm producer), và thread factory có tên để dễ đọc thread dump. Đo kích thước queue và số task bị từ chối.",
    ],
    example: String.raw`ExecutorService pool = new ThreadPoolExecutor(
    16, 16, 0, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(200),
    Thread.ofPlatform().name("report-", 0).factory(),
    new ThreadPoolExecutor.AbortPolicy());`,
    followUps: [
      {
        question: "CallerRunsPolicy hoạt động thế nào và có nguy cơ gì?",
        answer: "Khi pool và queue đầy, task được chạy ngay trên thread gọi submit, tự nhiên làm chậm nguồn phát (backpressure). Nguy cơ là nếu thread gọi là thread HTTP hay event loop, nó bị chặn và ảnh hưởng tới việc nhận request khác.",
      },
      {
        question: "Vì sao nên đặt tên cho thread trong pool?",
        answer: "Thread dump và log hiển thị tên thread. Tên như report-3 hay payment-client-7 cho biết ngay thread thuộc pool nào khi điều tra treo hay CPU cao, thay vì pool-12-thread-4 vô nghĩa.",
      },
      {
        question: "Shutdown executor đúng cách thế nào?",
        answer: "Gọi shutdown() để ngừng nhận task mới, awaitTermination với timeout để chờ task đang chạy, rồi shutdownNow() nếu quá hạn (gửi interrupt). Gắn vào quy trình tắt ứng dụng, nếu không task đang chạy có thể bị cắt ngang khi JVM thoát.",
      },
    ],
  },
  {
    id: "java-middle-32",
    level: "middle",
    section: "Concurrency",
    topics: ["completablefuture", "async"],
    question: "Những bẫy phổ biến khi dùng CompletableFuture là gì?",
    answer: "(1) Mặc định chạy trên ForkJoinPool.commonPool, vốn không hợp với I/O chặn. (2) Exception bị nuốt nếu không xử lý (exceptionally, handle). (3) join() hoặc get() không có timeout có thể treo mãi. (4) Ngữ cảnh như MDC, security context, transaction không tự đi theo sang thread khác.",
    explanation: [
      "supplyAsync(() -> callHttp()) không truyền executor sẽ dùng chung commonPool với parallel stream và các thư viện khác. Vài lời gọi chậm là đủ chiếm hết thread. Luôn truyền executor riêng có giới hạn cho tác vụ I/O.",
      "Exception xảy ra trong một stage chỉ lộ ra khi có ai đó join hoặc xử lý nó. Fire-and-forget mà không có exceptionally thì lỗi biến mất không để lại dấu vết. Đặt timeout rõ ràng bằng orTimeout(2, SECONDS) hoặc completeOnTimeout(fallback, ...).",
      "Gộp nhiều lời gọi song song: CompletableFuture.allOf(...) rồi join từng cái. Khi một cái lỗi, các cái khác vẫn chạy tiếp vì CompletableFuture không tự hủy công việc bên dưới. Với Java 21+, virtual thread kết hợp structured concurrency thường cho code dễ đọc hơn chuỗi callback.",
    ],
    followUps: [
      {
        question: "thenApply và thenCompose khác nhau thế nào?",
        answer: "thenApply biến đổi kết quả bằng hàm đồng bộ trả về giá trị. thenCompose dùng khi hàm trả về một CompletableFuture khác, để làm phẳng thay vì tạo CompletableFuture lồng nhau. Tương tự map và flatMap.",
      },
      {
        question: "Các method có hậu tố Async (thenApplyAsync) khác bản thường ra sao?",
        answer: "Bản thường chạy callback trên thread hoàn thành stage trước (hay thread gọi nếu đã hoàn thành). Bản Async đẩy callback sang executor (mặc định commonPool, nên truyền executor riêng). Dùng Async khi callback nặng để không chặn thread của thư viện I/O.",
      },
      {
        question: "Hủy (cancel) một CompletableFuture có dừng công việc bên dưới không?",
        answer: "Không. cancel() chỉ đánh dấu future là bị hủy, không ngắt thread đang chạy tác vụ. Tác vụ phải tự kiểm tra hay dùng cơ chế hủy riêng. Structured concurrency (Java 21+) giải quyết tốt hơn việc hủy các tác vụ con.",
      },
    ],
  },
  {
    id: "java-senior-03",
    level: "senior",
    section: "Concurrency",
    topics: ["jmm", "happens-before", "safe-publication"],
    question: "Safe publication và quan hệ happens-before trong Java Memory Model là gì?",
    answer: "Happens-before là quy tắc đảm bảo mọi ghi trước điểm đồng bộ (unlock, ghi volatile, start thread...) được thấy bởi thread đọc sau điểm đồng bộ tương ứng. Safe publication là công bố tham chiếu tới object qua một quan hệ như vậy, để thread khác thấy object đã khởi tạo đầy đủ.",
    explanation: [
      "Nếu gán instance = new Config() vào một field thường, thread khác có thể thấy tham chiếu khác null nhưng các field bên trong vẫn là giá trị mặc định, vì CPU và JIT được phép sắp xếp lại các lệnh ghi. Lỗi này hiếm, phụ thuộc kiến trúc CPU, và gần như không thể tái hiện trong test.",
      "Các cách công bố an toàn: khởi tạo trong static initializer, gán vào field volatile hoặc AtomicReference, đặt vào concurrent collection, trao qua lock, hoặc dùng field final. JMM đảm bảo field final được thấy đúng sau constructor, miễn là this không bị lộ ra ngoài trong lúc khởi tạo.",
      "Không để this thoát ra trong constructor, ví dụ đăng ký listener hay start thread bên trong constructor. Khi đó thread khác có thể dùng object chưa khởi tạo xong. Dùng static factory method để khởi tạo xong rồi mới đăng ký.",
    ],
    followUps: [
      {
        question: "Những hành động nào tạo quan hệ happens-before trong Java?",
        answer: "Unlock một monitor và lần lock sau đó của cùng monitor, ghi rồi đọc cùng biến volatile, Thread.start() với mọi hành động trong thread mới, mọi hành động trong thread với Thread.join() thành công, đặt vào và lấy ra từ concurrent collection, và việc hoàn thành constructor với field final.",
      },
      {
        question: "Vì sao lỗi thiếu happens-before hiếm khi tái hiện được trong test?",
        answer: "Chúng phụ thuộc vào cách JIT tối ưu, kiến trúc CPU (x86 có mô hình bộ nhớ mạnh hơn ARM), và thời điểm. Code sai có thể chạy đúng hàng triệu lần trên máy dev x86 rồi lỗi trên server ARM. Công cụ như jcstress giúp kiểm tra.",
      },
      {
        question: "Vì sao không nên start thread trong constructor?",
        answer: "Thread mới có thể chạy và truy cập this trước khi constructor hoàn thành, thấy object ở trạng thái khởi tạo dở, kể cả field final chưa được đảm bảo. Dùng factory method tạo object xong rồi mới start.",
      },
    ],
  },
  {
    id: "java-senior-04",
    level: "senior",
    section: "Concurrency",
    topics: ["thread-pool", "cpu-bound", "io-bound"],
    question: "Thiết kế executor cho workload CPU-bound và I/O-bound khác nhau thế nào?",
    answer: "CPU-bound: số thread xấp xỉ số core, vì thêm nữa chỉ tăng context switch. I/O-bound: cần nhiều thread hơn, ước lượng bằng core × (1 + thời gian chờ / thời gian tính toán), hoặc dùng virtual thread. Tách riêng pool cho từng loại để chúng không ảnh hưởng nhau.",
    explanation: [
      "Trộn hai loại trong một pool là sai: task I/O chờ mạng giữ thread, task CPU phải xếp hàng sau dù CPU đang rảnh. Ngược lại, nhiều task CPU nặng làm task I/O nhỏ bị trễ.",
      "Bulkhead: mỗi dependency bên ngoài có pool hoặc semaphore riêng có giới hạn. Khi service thanh toán chậm, chỉ pool thanh toán bị đầy, các luồng khác vẫn chạy bình thường.",
      "Giới hạn thật thường nằm ở downstream (connection pool DB 20 kết nối) chứ không ở số thread. 200 thread gọi vào một pool 20 kết nối chỉ tạo hàng đợi. Hãy định cỡ pool theo đúng nút cổ chai và đo bằng metric: active thread, kích thước queue, thời gian chờ.",
    ],
    followUps: [
      {
        question: "Công thức ước lượng số thread cho tác vụ I/O-bound là gì?",
        answer: "Số thread ≈ số core × (1 + thời gian chờ / thời gian tính toán). Ví dụ 8 core, tác vụ chờ 90ms tính 10ms thì khoảng 80 thread. Đây chỉ là điểm khởi đầu, phải đo thực tế và chú ý giới hạn của downstream.",
      },
      {
        question: "Bulkhead bằng thread pool và bằng semaphore khác nhau thế nào?",
        answer: "Thread pool tách hẳn thread cho mỗi dependency, cô lập tốt và hỗ trợ timeout, nhưng tốn thread và context switch. Semaphore chỉ giới hạn số lời gọi đồng thời trên thread hiện có, nhẹ hơn, hợp với virtual thread hay code bất đồng bộ.",
      },
      {
        question: "Metric nào cho thấy thread pool đang là nút cổ chai?",
        answer: "Số active thread luôn bằng max, kích thước queue tăng, thời gian chờ trong queue tăng, và số task bị từ chối. Micrometer có ExecutorServiceMetrics để xuất các chỉ số này.",
      },
    ],
  },
  {
    id: "java-senior-23",
    level: "senior",
    section: "Concurrency",
    topics: ["virtual-threads", "loom"],
    question: "Virtual thread (Java 21) giúp gì, và có những giới hạn nào?",
    answer: "Virtual thread rất nhẹ, có thể tạo hàng triệu cái. Khi chặn I/O, nó nhả carrier thread cho việc khác, nên code đồng bộ đơn giản đạt được khả năng mở rộng gần với code async. Nó không làm tác vụ CPU nhanh hơn, không bỏ được giới hạn ở downstream, và có thể bị pin vào carrier.",
    explanation: [
      "Phù hợp với service kiểu thread-per-request, gọi nhiều HTTP hay DB và thời gian chờ chiếm chủ yếu. Spring Boot 3.2+ bật bằng spring.threads.virtual.enabled=true. Không dùng pool cho virtual thread, cứ tạo mỗi task một cái.",
      "Giới hạn: chỉ có 20 kết nối DB thì 10.000 virtual thread vẫn phải chờ nhau, chỉ là chờ rẻ hơn. Cần Semaphore để giới hạn truy cập vào tài nguyên khan hiếm. ThreadLocal nặng nhân lên theo hàng triệu thread cũng tốn nhiều bộ nhớ.",
      "Pinning: trước JDK 24, chặn I/O bên trong khối synchronized hoặc lời gọi native sẽ giữ luôn carrier thread, và vài cái như vậy có thể làm cạn carrier pool. Phát hiện bằng JFR event jdk.VirtualThreadPinned. Nếu chưa nâng JDK được thì thay synchronized bằng ReentrantLock ở những chỗ có I/O.",
    ],
    followUps: [
      {
        question: "Có nên dùng thread pool cho virtual thread không?",
        answer: "Không. Virtual thread rẻ nên tạo mỗi task một cái (Executors.newVirtualThreadPerTaskExecutor()). Pool hóa virtual thread làm mất ý nghĩa của chúng. Muốn giới hạn đồng thời tới một tài nguyên thì dùng Semaphore.",
      },
      {
        question: "Virtual thread có giúp ứng dụng CPU-bound không?",
        answer: "Không. Chúng vẫn chạy trên số carrier thread bằng số core, nên tác vụ thuần tính toán không nhanh hơn. Lợi ích chỉ đến khi phần lớn thời gian là chờ I/O.",
      },
      {
        question: "Ứng dụng đang dùng WebFlux có nên chuyển sang virtual thread không?",
        answer: "Nếu lý do dùng WebFlux chỉ là để xử lý nhiều kết nối đồng thời, virtual thread cho khả năng mở rộng tương tự với code tuần tự dễ đọc và debug hơn. Nếu cần streaming và backpressure theo kiểu reactive, WebFlux vẫn có giá trị.",
      },
    ],
  },
  {
    id: "java-senior-18",
    level: "senior",
    section: "Concurrency",
    topics: ["backpressure", "resilience"],
    question: "Backpressure nên được đặt ở đâu trong một Java service?",
    answer: "Ở mọi ranh giới tiếp nhận công việc: bounded queue của executor, giới hạn đồng thời theo từng dependency (semaphore hoặc bulkhead), giới hạn kết nối hoặc request ở tầng HTTP server, và consumer message (prefetch hoặc max-in-flight). Khi đầy thì từ chối hoặc làm chậm nguồn phát, không tích lũy vô hạn.",
    explanation: [
      "Mục tiêu là giữ cho hệ thống hoạt động ở mức tải nó xử lý được, thay vì nhận hết rồi chết. Mỗi hàng đợi không giới hạn là một điểm có thể gây OOM và làm latency tăng không kiểm soát.",
      "Tầng HTTP: giới hạn số request đồng thời (Tomcat maxThreads cộng acceptCount, hoặc một filter dùng semaphore) và trả 503 kèm Retry-After. Tầng message: Kafka thì giới hạn max.poll.records và tạm dừng partition khi xử lý không kịp, RabbitMQ thì dùng prefetch count.",
      "Reactive (Project Reactor) có backpressure tích hợp theo cơ chế request(n), nhưng chỉ khi mọi thành phần trong chuỗi tôn trọng nó. Một lệnh block() hay một buffer không giới hạn ở giữa là đủ phá vỡ cả chuỗi.",
    ],
    followUps: [
      {
        question: "Tomcat từ chối request khi quá tải theo cơ chế nào?",
        answer: "maxThreads giới hạn số request xử lý đồng thời, acceptCount là hàng đợi kết nối khi mọi thread bận. Vượt quá thì kết nối bị từ chối hay timeout ở tầng TCP. Một filter dùng semaphore trả 503 rõ ràng giúp client và load balancer hiểu hệ thống đang quá tải.",
      },
      {
        question: "Backpressure với Kafka consumer trong Java làm thế nào?",
        answer: "Giới hạn max.poll.records, xử lý xong lô hiện tại rồi mới poll tiếp, và khi xử lý bị chậm thì gọi consumer.pause() cho các partition rồi resume() khi bắt kịp, đồng thời vẫn poll để giữ heartbeat.",
      },
      {
        question: "Vì sao một lệnh block() trong chuỗi Reactor phá vỡ backpressure?",
        answer: "block() chặn thread hiện tại chờ kết quả, biến chuỗi bất đồng bộ thành đồng bộ. Nếu chạy trên event loop thread thì chặn mọi request khác của loop đó. Reactor còn ném lỗi khi block() trên thread không cho phép.",
      },
    ],
  },
  {
    id: "java-senior-24",
    level: "senior",
    section: "Concurrency",
    topics: ["threadlocal", "mdc", "thread-pool"],
    question: "ThreadLocal gây ra vấn đề gì khi dùng với thread pool?",
    answer: "Thread trong pool được tái sử dụng, nên giá trị ThreadLocal không được xóa sẽ rò sang request sau (lộ user hay tenant của người khác) và giữ object lâu (memory leak). Luôn set và remove() trong try/finally, và truyền ngữ cảnh một cách tường minh khi chuyển sang thread khác.",
    explanation: [
      "Ví dụ nguy hiểm: filter đặt TenantContext.set(tenantId) nhưng quên clear khi request lỗi. Request tiếp theo trên cùng thread, nếu không có tenant header, sẽ đọc nhầm tenant cũ và truy cập dữ liệu của khách khác. Đây là lỗ hổng bảo mật, không chỉ là bug.",
      "MDC của logging và SecurityContextHolder của Spring đều dựa trên ThreadLocal. Khi chuyển công việc sang executor hoặc CompletableFuture, ngữ cảnh không tự đi theo. Phải bọc task (TaskDecorator trong Spring, DelegatingSecurityContextExecutor) hoặc dùng context propagation của Micrometer.",
      "Java 21+ có ScopedValue (preview, được finalize ở các bản sau) là giải pháp an toàn hơn: giá trị bất biến, gắn với một phạm vi lời gọi, và tự hết hiệu lực khi thoát phạm vi, nên không thể quên dọn dẹp.",
    ],
    example: String.raw`try {
  TenantContext.set(tenantId);
  chain.doFilter(request, response);
} finally {
  TenantContext.clear(); // bắt buộc
}`,
    followUps: [
      {
        question: "TaskDecorator của Spring dùng để làm gì?",
        answer: "Bọc mỗi Runnable được gửi vào ThreadPoolTaskExecutor: sao chép MDC và SecurityContext từ thread gửi sang thread chạy, rồi dọn sạch sau khi chạy xong. Giải quyết vấn đề mất ngữ cảnh với @Async.",
      },
      {
        question: "InheritableThreadLocal có giải quyết được vấn đề với thread pool không?",
        answer: "Không. Giá trị chỉ được sao chép khi thread con được tạo, mà thread trong pool được tạo một lần rồi tái sử dụng, nên giá trị bị cũ hay sai. Cần truyền ngữ cảnh tường minh lúc gửi task.",
      },
      {
        question: "ScopedValue khác ThreadLocal ở điểm nào?",
        answer: "ScopedValue bất biến, chỉ có giá trị trong phạm vi của một lời gọi ScopedValue.where(...).run(...), và tự hết hiệu lực khi phạm vi kết thúc, nên không thể quên dọn. Nó cũng được truyền hiệu quả sang các tác vụ con của structured concurrency.",
      },
    ],
  },
  {
    id: "java-senior-28",
    level: "senior",
    section: "Concurrency",
    topics: ["reactive", "webflux", "virtual-threads", "spring-mvc"],
    question: "Chọn mô hình xử lý cho một service Java mới: Spring MVC với thread pool truyền thống, Spring MVC với virtual threads, hay Spring WebFlux (reactive)? Phân tích theo khả năng mở rộng, độ phức tạp, debug, và hệ sinh thái thư viện.",
    answer: "MVC truyền thống: đơn giản, hệ sinh thái đầy đủ, nhưng mỗi request chiếm một thread platform nên số request đồng thời bị giới hạn bởi kích thước pool. MVC với virtual threads (Java 21+, Spring Boot 3.2+): giữ code tuần tự dễ đọc nhưng mở rộng tốt cho tải I/O, gần như mặc định hợp lý cho service mới. WebFlux: mở rộng tốt với ít thread, có backpressure và streaming, nhưng code phức tạp, stack trace khó đọc, và mọi thư viện trong đường đi phải không chặn (R2DBC thay JDBC). Chỉ chọn WebFlux khi thực sự cần streaming hay backpressure end-to-end.",
    explanation: [
      "Lý do chính để chọn reactive trước đây là khả năng phục vụ hàng chục nghìn kết nối đồng thời chủ yếu chờ I/O. Virtual threads giải quyết đúng vấn đề đó mà không đòi hỏi thay đổi mô hình lập trình, nên phần lớn lợi thế của WebFlux cho ứng dụng CRUD và gọi API đã thu hẹp.",
      "Chi phí của reactive: mọi lời gọi chặn (JDBC, thư viện cũ, block()) trong chuỗi reactive đều có thể làm tê liệt event loop. Debug khó vì stack trace không phản ánh luồng logic. ThreadLocal (MDC, SecurityContext) không hoạt động tự nhiên mà phải dùng Reactor Context. Team cần thời gian đáng kể để thành thạo.",
      "Reactive vẫn phù hợp khi: streaming dữ liệu lớn hay vô hạn (SSE, WebSocket, xử lý luồng event) có backpressure, gateway hay proxy nhiều kết nối (Spring Cloud Gateway), hay team đã thành thạo và hệ sinh thái đã reactive hoàn toàn.",
      "Dù chọn mô hình nào, giới hạn thật thường là downstream (DB với 20 kết nối, API bên thứ ba với rate limit). Mô hình xử lý chỉ quyết định chi phí của việc chờ, không làm downstream nhanh hơn.",
    ],
    followUps: [
      {
        question: "Bật virtual threads trong Spring Boot cần kiểm tra những gì?",
        answer: "Đặt spring.threads.virtual.enabled=true (Boot 3.2+), kiểm tra pinning nếu JDK dưới 24 (synchronized quanh I/O trong thư viện như driver JDBC cũ), giới hạn đồng thời tới tài nguyên khan hiếm bằng Semaphore hay pool, và load test để so sánh trước và sau.",
      },
      {
        question: "R2DBC có nên dùng thay JDBC không?",
        answer: "Chỉ khi toàn bộ ứng dụng là reactive. R2DBC hỗ trợ ít tính năng hơn JDBC và JPA (không có lazy loading, ORM đơn giản hơn), hệ sinh thái nhỏ hơn. Với virtual threads, JDBC trên ứng dụng MVC là lựa chọn đơn giản và đủ mở rộng cho hầu hết trường hợp.",
      },
      {
        question: "Kotlin coroutines nằm ở đâu trong lựa chọn này?",
        answer: "Coroutines cho code tuần tự dễ đọc trên nền không chặn, tích hợp tốt với WebFlux (suspend function thay cho Mono và Flux) và Spring. Là lựa chọn tốt cho team dùng Kotlin muốn lợi ích của reactive mà không phải viết chuỗi toán tử phức tạp.",
      },
    ],
  },

  // ---------- 5. Spring ----------
  {
    id: "java-middle-08",
    level: "middle",
    section: "Spring",
    topics: ["spring", "dependency-injection"],
    question: "Vì sao nên ưu tiên constructor injection thay vì field injection (@Autowired trên field)?",
    answer: "Constructor injection làm dependency rõ ràng và bắt buộc, cho phép field final (bất biến), dễ test bằng cách new trực tiếp không cần Spring, và lộ ra sớm khi một class có quá nhiều dependency hoặc có vòng phụ thuộc.",
    explanation: [
      "Với field injection, class không thể khởi tạo hợp lệ ngoài container. Unit test phải dùng reflection hoặc khởi động Spring context, và lỗi thiếu bean chỉ lộ ra khi gọi tới. Constructor injection thì báo lỗi ngay lúc khởi động context.",
      "Constructor có 8 tham số là tín hiệu thiết kế: class đang gánh quá nhiều trách nhiệm. Field injection che giấu tín hiệu đó vì thêm một dòng @Autowired trông rất vô hại.",
      "Vòng phụ thuộc A → B → A sẽ làm constructor injection thất bại khi khởi động. Đây là điều tốt, vì nó buộc bạn tách lại thiết kế, ví dụ tách phần dùng chung ra service thứ ba hoặc dùng event. Từ Spring Boot 2.6, circular reference mặc định bị cấm.",
    ],
    example: String.raw`@Service
public class OrderService {
  private final OrderRepository orders;
  private final PaymentClient payments;

  public OrderService(OrderRepository orders, PaymentClient payments) {
    this.orders = orders;
    this.payments = payments;
  }
}`,
    followUps: [
      {
        question: "Có cần @Autowired trên constructor không?",
        answer: "Không, từ Spring 4.3 nếu class chỉ có một constructor thì Spring tự dùng nó để inject. Lombok @RequiredArgsConstructor kết hợp field final là cách viết gọn phổ biến.",
      },
      {
        question: "Có nhiều implementation của một interface thì Spring chọn bean nào?",
        answer: "Báo lỗi nếu không phân biệt được. Dùng @Primary cho mặc định, @Qualifier hay tên tham số trùng tên bean để chọn cụ thể, hoặc inject List<Interface> hay Map<String, Interface> để nhận tất cả (hữu ích cho strategy pattern).",
      },
      {
        question: "Setter injection còn được dùng khi nào?",
        answer: "Cho dependency tùy chọn có giá trị mặc định, hay để phá vòng phụ thuộc trong code cũ khi chưa refactor được. Nhưng vòng phụ thuộc nên được sửa tận gốc bằng cách tách lại trách nhiệm.",
      },
    ],
  },
  {
    id: "java-middle-33",
    level: "middle",
    section: "Spring",
    topics: ["spring", "bean-scope", "thread-safety"],
    question: "Bean mặc định trong Spring có scope gì? Điều đó ảnh hưởng thế nào tới việc lưu trạng thái?",
    answer: "Mặc định là singleton: một instance cho mỗi container, dùng chung cho mọi request và thread. Vì vậy bean không được giữ trạng thái theo request trong field. Mọi field phải là dependency bất biến hoặc cấu trúc thread-safe.",
    explanation: [
      "Lỗi kinh điển: @Service có field private User currentUser được gán trong một method rồi dùng ở method khác. Hai request đồng thời ghi đè lẫn nhau, và người dùng A thấy dữ liệu của B. Trạng thái theo request phải truyền qua tham số hoặc đặt trong scope request.",
      "Các scope khác: prototype (mỗi lần lấy tạo instance mới, nhưng inject vào một singleton thì chỉ tạo một lần lúc inject), request và session (dùng proxy theo HTTP request hay session). Inject một bean scope hẹp vào singleton cần scoped proxy hoặc ObjectProvider.",
      "Field có thể thay đổi trong singleton chỉ nên là cache hoặc counter thread-safe (ConcurrentHashMap, AtomicLong), và phải có lý do rõ ràng.",
    ],
    followUps: [
      {
        question: "Inject một bean prototype vào singleton thì có được instance mới mỗi lần dùng không?",
        answer: "Không, singleton chỉ được inject một lần lúc khởi tạo, nên giữ mãi một instance prototype đó. Muốn instance mới mỗi lần thì inject ObjectProvider<T> và gọi getObject(), hay dùng method injection (@Lookup).",
      },
      {
        question: "Bean request scope hoạt động trong singleton thế nào?",
        answer: "Spring inject một proxy. Mỗi lần gọi method trên proxy, nó tìm instance thật gắn với HTTP request hiện tại. Gọi ngoài ngữ cảnh request (trong job nền, @Async) sẽ lỗi vì không có request nào.",
      },
      {
        question: "Bean singleton có tự thread-safe không?",
        answer: "Không. Spring chỉ đảm bảo có một instance, không đồng bộ hóa gì cả. Bean thread-safe khi không có trạng thái thay đổi được, hoặc trạng thái đó dùng cấu trúc đồng bộ.",
      },
    ],
  },
  {
    id: "java-middle-34",
    level: "middle",
    section: "Spring",
    topics: ["spring", "aop", "proxy"],
    question: "Spring AOP (dùng cho @Transactional, @Cacheable, @Async...) hoạt động như thế nào?",
    answer: "Spring bọc bean bằng một proxy: JDK dynamic proxy nếu proxy theo interface, CGLIB subclass nếu proxy theo class (mặc định của Spring Boot). Lời gọi từ bên ngoài đi qua proxy, nơi chạy logic trước và sau (mở transaction, kiểm tra cache), rồi mới tới object thật.",
    explanation: [
      "Hệ quả quan trọng nhất: chỉ lời gọi đi qua proxy mới được áp dụng annotation. Một method gọi method khác trong cùng class (this.foo()) đi thẳng tới object thật, bỏ qua proxy, nên @Transactional, @Cacheable hay @Async trên method đó bị bỏ qua.",
      "Với CGLIB, method private, final, hoặc static không override được nên không bị chặn. Đặt @Transactional lên method private không có tác dụng gì, và không có cảnh báo khi biên dịch.",
      "Hiểu cơ chế proxy giúp đọc stack trace (các frame CGLIB$$, TransactionInterceptor) và giải thích hành vi 'lạ'. Muốn chặn được cả lời gọi nội bộ thì phải dùng AspectJ weaving lúc biên dịch hoặc lúc nạp class, nhưng hiếm khi đáng với độ phức tạp tăng thêm.",
    ],
    followUps: [
      {
        question: "Vì sao @Transactional trên method private không có tác dụng?",
        answer: "Proxy CGLIB tạo subclass và override method để chèn logic, mà method private (và final, static) không override được. Spring không báo lỗi, annotation chỉ đơn giản bị bỏ qua.",
      },
      {
        question: "@Async có cùng bẫy self-invocation như @Transactional không?",
        answer: "Có. Gọi this.asyncMethod() trong cùng class chạy đồng bộ vì không đi qua proxy. Ngoài ra @Async cần executor được cấu hình (mặc định có thể là SimpleAsyncTaskExecutor tạo thread mới mỗi lần) và exception từ method void không tự lan ra.",
      },
      {
        question: "JDK dynamic proxy và CGLIB khác nhau thế nào khi inject?",
        answer: "JDK proxy chỉ implement interface, nên inject theo class cụ thể sẽ lỗi. CGLIB tạo subclass nên inject theo class được. Spring Boot mặc định dùng CGLIB (proxyTargetClass = true) để tránh bất ngờ này.",
      },
    ],
  },
  {
    id: "java-middle-07",
    level: "middle",
    section: "Spring",
    topics: ["spring", "transaction", "self-invocation"],
    question: "Vì sao @Transactional không hoạt động khi gọi method trong cùng class (self-invocation)? Sửa thế nào?",
    answer: "Vì @Transactional được thực thi bởi proxy. this.method() không đi qua proxy nên không có transaction nào được mở. Cách sửa: tách method ra một bean khác, hoặc đặt @Transactional ở method public được gọi từ bên ngoài, hoặc dùng TransactionTemplate để quản lý transaction trong code.",
    explanation: [
      "Ví dụ: method public importAll() không có annotation, vòng lặp gọi this.importOne(row) có @Transactional(REQUIRES_NEW). Ý định là mỗi dòng một transaction riêng, nhưng thực tế không có transaction nào cả. Mỗi câu SQL tự commit (auto-commit), nên một dòng lỗi giữa chừng để lại dữ liệu nửa vời.",
      "Cách sạch nhất là tách importOne sang RowImporter bean. Như vậy ranh giới transaction thành ranh giới của class, dễ thấy và dễ test. TransactionTemplate cũng là lựa chọn tốt khi cần kiểm soát chi tiết trong cùng một method.",
      "Tự inject chính mình (@Lazy self) hay AopContext.currentProxy() chạy được nhưng làm code khó hiểu, nên tránh. Kiểm tra có transaction hay không bằng TransactionSynchronizationManager.isActualTransactionActive() trong test, hoặc bật log của org.springframework.transaction.",
    ],
    example: String.raw`@Service
class ImportService {
  private final RowImporter importer;
  void importAll(List<Row> rows) {
    rows.forEach(importer::importOne); // đi qua proxy
  }
}
@Service
class RowImporter {
  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void importOne(Row row) { /* ... */ }
}`,
    followUps: [
      {
        question: "TransactionTemplate dùng thế nào?",
        answer: "Inject TransactionTemplate (có thể cấu hình propagation, isolation, timeout), gọi execute(status -> { ... }) và mọi thứ bên trong chạy trong transaction. Hợp khi cần kiểm soát ranh giới transaction chi tiết trong một method, hay trong vòng lặp mỗi phần tử một transaction.",
      },
      {
        question: "Làm sao biết code đang chạy trong transaction?",
        answer: "TransactionSynchronizationManager.isActualTransactionActive() trong code hay test, hoặc bật log DEBUG cho org.springframework.transaction để thấy transaction được mở và commit ở đâu.",
      },
      {
        question: "@Transactional đặt ở interface hay class thì tốt hơn?",
        answer: "Nên đặt ở class hay method của class. Đặt ở interface chỉ hoạt động với proxy dựa trên interface, nên có thể bị bỏ qua khi dùng CGLIB hay AspectJ.",
      },
    ],
  },
  {
    id: "java-middle-35",
    level: "middle",
    section: "Spring",
    topics: ["spring", "transaction", "rollback"],
    question: "Mặc định @Transactional rollback khi nào? Vì sao có trường hợp lỗi xảy ra mà dữ liệu vẫn được commit?",
    answer: "Mặc định chỉ rollback khi có RuntimeException hoặc Error ném ra khỏi method. Checked exception không gây rollback. Nếu bạn catch exception bên trong method và không ném lại, transaction vẫn commit bình thường.",
    explanation: [
      "Quy tắc này kế thừa từ EJB: checked exception được coi là 'kết quả nghiệp vụ có thể dự đoán'. Vì vậy method ném IOException sẽ commit những gì đã ghi trước đó. Dùng @Transactional(rollbackFor = Exception.class) nếu muốn rollback cả khi gặp checked exception.",
      "Bẫy ngược lại: một method @Transactional bên trong (cùng transaction, REQUIRED) ném RuntimeException, method bên ngoài catch lỗi đó và tiếp tục. Lúc commit, Spring ném UnexpectedRollbackException, vì transaction đã bị đánh dấu rollback-only từ bên trong.",
      "Muốn đánh dấu rollback mà không ném lỗi: TransactionAspectSupport.currentTransactionStatus().setRollbackOnly(). Nhưng thường rõ ràng hơn là để exception lan ra ngoài và xử lý ở tầng controller.",
    ],
    followUps: [
      {
        question: "UnexpectedRollbackException xảy ra khi nào?",
        answer: "Method bên trong cùng transaction (REQUIRED) ném RuntimeException nên transaction bị đánh dấu rollback-only, method bên ngoài catch lỗi và tiếp tục. Khi commit, Spring phát hiện đánh dấu và ném lỗi này. Giải pháp là để lỗi lan ra, hay dùng REQUIRES_NEW cho phần được phép thất bại riêng.",
      },
      {
        question: "@Transactional(readOnly = true) có tác dụng gì?",
        answer: "Gợi ý cho driver và DB tối ưu (có thể route sang replica với cấu hình phù hợp), Hibernate tắt dirty checking và không flush, giảm bộ nhớ và CPU. Không thực sự ngăn mọi lệnh ghi ở mọi DB.",
      },
      {
        question: "Timeout của transaction đặt ở đâu?",
        answer: "@Transactional(timeout = 5) đặt giới hạn thời gian, Spring truyền xuống statement timeout của JDBC. Kết hợp statement_timeout ở DB để không có transaction nào chạy quá lâu và giữ khóa.",
      },
    ],
  },
  {
    id: "java-middle-11",
    level: "middle",
    section: "Spring",
    topics: ["validation", "api-design"],
    question: "Validation nên đặt ở đâu trong một Spring service?",
    answer: "Nhiều lớp với vai trò khác nhau. Ở biên (controller hoặc DTO với Bean Validation) kiểm tra định dạng và cấu trúc. Ở domain kiểm tra quy tắc nghiệp vụ và bất biến. Ở DB dùng constraint làm lưới an toàn cuối cùng cho tính toàn vẹn khi có đồng thời.",
    explanation: [
      "Ở biên: @Valid kèm @NotBlank, @Email, @Size trên request DTO giúp từ chối sớm input sai định dạng với lỗi 400 rõ ràng, trước khi chạm tới logic nghiệp vụ. Nhưng tầng này không biết 'email đã tồn tại' hay 'đơn đã thanh toán thì không hủy được'.",
      "Ở domain: quy tắc nghiệp vụ nằm trong entity hoặc domain service (order.cancel() ném lỗi khi trạng thái không hợp lệ). Nhờ vậy mọi đường vào, gồm REST, message consumer và batch job, đều được bảo vệ, chứ không chỉ endpoint có @Valid.",
      "Ở DB: UNIQUE, FK, CHECK bắt các race condition mà tầng application không thấy, như hai request đăng ký cùng một email cùng lúc. Bắt DataIntegrityViolationException để chuyển thành lỗi 409 thân thiện với người dùng.",
    ],
    followUps: [
      {
        question: "Validate theo nhóm (validation groups) dùng khi nào?",
        answer: "Khi cùng một DTO có quy tắc khác nhau cho từng thao tác: id phải null khi tạo nhưng bắt buộc khi cập nhật. Khai báo groups trên constraint và dùng @Validated(Create.class). Nhiều đội chọn DTO riêng cho mỗi thao tác vì rõ ràng hơn.",
      },
      {
        question: "Viết custom constraint cho quy tắc phức tạp (ngày kết thúc sau ngày bắt đầu) thế nào?",
        answer: "Tạo annotation đặt ở mức class kèm ConstraintValidator kiểm tra nhiều field. Với quy tắc cần dữ liệu từ DB (email đã tồn tại), nên kiểm tra ở tầng service và dựa vào unique constraint thay vì validator.",
      },
      {
        question: "Trả lỗi validate cho client theo định dạng nào?",
        answer: "Mã 400 hay 422 với danh sách lỗi theo field (tên field, mã lỗi, thông điệp), ví dụ theo RFC 9457 Problem Details. Client hiển thị lỗi đúng ô nhập, và mã lỗi ổn định giúp dịch thông điệp.",
      },
    ],
  },
  {
    id: "java-senior-29",
    level: "senior",
    section: "Spring",
    topics: ["spring-boot", "auto-configuration", "startup-time", "graalvm"],
    question: "Spring Boot auto-configuration hoạt động thế nào (@SpringBootApplication, @Conditional, thứ tự cấu hình)? Làm sao điều tra khi một bean 'tự dưng' xuất hiện hay không xuất hiện, và tối ưu thời gian khởi động (lazy init, CDS, AOT, GraalVM native image)?",
    answer: "@SpringBootApplication gộp @Configuration, @ComponentScan và @EnableAutoConfiguration. Spring Boot đọc danh sách lớp auto-configuration từ file AutoConfiguration.imports trong các jar, mỗi lớp có điều kiện (@ConditionalOnClass, @ConditionalOnMissingBean, @ConditionalOnProperty) quyết định có tạo bean hay không. Bean bạn tự khai báo thường thắng vì auto-configuration dùng @ConditionalOnMissingBean. Điều tra bằng --debug (condition evaluation report) hay endpoint actuator /conditions. Tối ưu khởi động bằng giảm classpath, lazy initialization, CDS, Spring AOT, và GraalVM native image cho trường hợp cần khởi động cực nhanh.",
    explanation: [
      "Thêm một starter vào classpath có thể kích hoạt cả một cấu hình: thêm spring-boot-starter-data-redis là có ngay RedisConnectionFactory với giá trị mặc định localhost:6379, và health check của Redis có thể làm readiness thất bại. Hiểu cơ chế điều kiện giúp giải thích các hành vi 'ma thuật' này.",
      "Condition evaluation report (chạy với --debug hay xem /actuator/conditions) liệt kê từng auto-configuration được áp dụng hay bị bỏ qua và vì sao. Đây là công cụ đầu tiên khi bean không như mong đợi. Có thể loại trừ auto-configuration cụ thể bằng spring.autoconfigure.exclude.",
      "Thời gian khởi động quan trọng với autoscaling và serverless. Các bước: bỏ dependency không dùng, spring.main.lazy-initialization (nhưng lỗi cấu hình chỉ lộ ra khi bean được dùng lần đầu), Class Data Sharing (giảm 20–40% thời gian khởi động), Spring AOT xử lý trước cấu hình lúc build, và GraalVM native image (khởi động vài chục mili giây, ít bộ nhớ, nhưng build chậm, hạn chế reflection và thư viện, peak throughput có thể thấp hơn JIT).",
    ],
    followUps: [
      {
        question: "Vì sao bean tự khai báo thường ghi đè được bean của auto-configuration?",
        answer: "Auto-configuration được xử lý sau cấu hình của ứng dụng, và phần lớn bean trong đó có @ConditionalOnMissingBean, nên khi bạn đã khai báo một bean cùng kiểu thì auto-configuration bỏ qua. Không phải mọi bean đều có điều kiện này, nên vẫn cần đọc report khi có xung đột.",
      },
      {
        question: "Thứ tự ưu tiên của nguồn cấu hình trong Spring Boot thế nào?",
        answer: "Từ cao xuống thấp (rút gọn): tham số dòng lệnh, biến môi trường, file application-{profile} bên ngoài jar, application-{profile} bên trong jar, application bên ngoài, application bên trong, giá trị mặc định. Biến môi trường SPRING_DATASOURCE_URL ghi đè spring.datasource.url trong file.",
      },
      {
        question: "Native image của GraalVM có nhược điểm gì?",
        answer: "Build chậm và tốn bộ nhớ, reflection, proxy động, resource phải được khai báo trước (Spring AOT giúp phần lớn), một số thư viện chưa tương thích, không có JIT nên throughput đỉnh có thể thấp hơn ứng dụng JVM đã warm up, và debug hay profile khác với JVM thông thường.",
      },
    ],
  },
  {
    id: "java-senior-05",
    level: "senior",
    section: "Spring",
    topics: ["spring", "transaction", "propagation"],
    question: "Propagation REQUIRES_NEW dùng khi nào và có những rủi ro gì?",
    answer: "REQUIRES_NEW tạm dừng transaction hiện tại và mở một transaction độc lập, commit hay rollback riêng. Phù hợp để ghi audit log hoặc ghi nhận lần thử dù nghiệp vụ chính rollback. Rủi ro: cần thêm một connection, gây deadlock khi hai transaction cùng chạm một hàng, và dữ liệu nhất quán một phần.",
    explanation: [
      "Mỗi REQUIRES_NEW giữ connection của transaction ngoài (đang tạm dừng) và lấy thêm một connection mới. Dưới tải cao, nếu pool có 10 connection và 10 request cùng đang ở transaction ngoài, cả 10 sẽ chờ connection thứ 11 mãi mãi. Đây là deadlock ở connection pool, rất khó chẩn đoán.",
      "Nếu transaction trong cập nhật một hàng mà transaction ngoài đã khóa, transaction trong sẽ chờ transaction ngoài, trong khi transaction ngoài đang chờ transaction trong kết thúc. Đây là deadlock mà DB không phát hiện được, vì nó nằm ở tầng application.",
      "Về ngữ nghĩa: transaction trong đã commit thì không rollback theo transaction ngoài được. Hãy chắc chắn đó đúng là điều bạn muốn, như audit 'đã thử thanh toán', chứ không phải 'đã thanh toán'. Thường thì outbox event hoặc ghi log bất đồng bộ là lựa chọn an toàn hơn.",
    ],
    followUps: [
      {
        question: "NESTED propagation khác REQUIRES_NEW thế nào?",
        answer: "NESTED dùng savepoint trong cùng transaction và cùng kết nối: rollback phần bên trong không ảnh hưởng phần ngoài, nhưng nếu transaction ngoài rollback thì phần trong cũng mất. Không tốn thêm kết nối, nhưng chỉ hoạt động với JDBC transaction manager.",
      },
      {
        question: "Làm sao phát hiện deadlock ở connection pool do REQUIRES_NEW?",
        answer: "Triệu chứng là mọi request treo đúng ở bước lấy kết nối, HikariCP báo timeout, trong khi DB không bận. Thread dump cho thấy nhiều thread đang giữ kết nối và cùng chờ getConnection. Load test với pool nhỏ giúp phát hiện sớm.",
      },
      {
        question: "Ghi audit log 'đã thử thanh toán' ngay cả khi transaction chính rollback, có cách nào ngoài REQUIRES_NEW?",
        answer: "Ghi audit qua kênh bất đồng bộ không phụ thuộc transaction (log có cấu trúc, gửi event sau khi bắt lỗi), hoặc dùng TransactionSynchronization afterCompletion để ghi sau khi biết kết quả. Tránh được việc giữ hai kết nối cùng lúc.",
      },
    ],
  },

  // ---------- 6. JPA & Hibernate ----------
  {
    id: "java-middle-19",
    level: "middle",
    section: "JPA & Hibernate",
    topics: ["jpa", "persistence-context", "dirty-checking"],
    question: "Persistence context và dirty checking của JPA là gì?",
    answer: "Persistence context là bộ nhớ đệm cấp 1 theo transaction, chứa các entity đang được quản lý. Khi flush hoặc commit, Hibernate so sánh trạng thái hiện tại của từng entity với snapshot lúc nạp, rồi tự sinh câu UPDATE cho những entity đã thay đổi, không cần gọi save().",
    explanation: [
      "Trong một transaction, findById cùng một id hai lần sẽ trả về cùng một object, và chỉ có một câu SELECT (identity map). Sửa field của entity đang được quản lý là đủ để nó được lưu, nên gọi repository.save() sau khi sửa là thừa.",
      "Mặt trái: nạp 10.000 entity trong một transaction thì giữ 10.000 object cộng 10.000 snapshot, và mỗi lần flush phải so sánh tất cả. Đó là lý do batch job chậm dần rồi OOM. Hãy xử lý theo lô, gọi flush() rồi clear() định kỳ, hoặc dùng @Transactional(readOnly = true) để Hibernate bỏ qua snapshot.",
      "Thay đổi vô tình cũng được lưu, ví dụ sửa entity để format dữ liệu hiển thị. Hãy map sang DTO trước khi chỉnh sửa cho tầng view, và giữ transaction gọn trong tầng service.",
    ],
    followUps: [
      {
        question: "Khi nào Hibernate flush các thay đổi xuống DB?",
        answer: "Mặc định (FlushMode AUTO) khi commit, và trước khi chạy một query có thể bị ảnh hưởng bởi thay đổi chưa flush. Có thể gọi flush() thủ công. Vì vậy lỗi constraint có thể xảy ra ở một dòng code khác hẳn chỗ đã sửa entity.",
      },
      {
        question: "Vì sao batch job xử lý 1 triệu entity chậm dần rồi OOM?",
        answer: "Persistence context giữ mọi entity đã nạp cùng snapshot, nên bộ nhớ tăng tuyến tính và mỗi lần flush phải so sánh tất cả. Xử lý theo lô, gọi flush() rồi clear() sau mỗi lô, hay dùng StatelessSession hoặc JDBC thuần.",
      },
      {
        question: "Entity detached là gì và merge() hoạt động thế nào?",
        answer: "Entity rời khỏi persistence context (sau khi transaction kết thúc hay clear()) thì không còn được theo dõi. merge() sao chép trạng thái của nó vào một entity managed (nạp từ DB nếu cần) và trả về bản managed đó, chứ không biến chính object truyền vào thành managed.",
      },
    ],
  },
  {
    id: "java-middle-10",
    level: "middle",
    section: "JPA & Hibernate",
    topics: ["jpa", "n-plus-one", "performance"],
    question: "N+1 query là gì và khắc phục thế nào trong JPA?",
    answer: "N+1 là khi 1 query lấy danh sách N entity, sau đó truy cập một quan hệ lazy của mỗi entity lại sinh thêm 1 query, tổng cộng N+1 query. Khắc phục bằng JOIN FETCH, @EntityGraph, batch fetching (@BatchSize hoặc hibernate.default_batch_fetch_size), hoặc truy vấn thẳng ra DTO projection.",
    explanation: [
      "Ví dụ: lấy 100 đơn hàng rồi gọi order.getCustomer().getName() cho từng đơn, sinh ra 101 query. Mỗi query chỉ 1ms nhưng cộng thêm round-trip mạng thì trang chậm hàng trăm mili giây. Khi dữ liệu lớn dần, mọi thứ còn tệ hơn mà không ai thay đổi dòng code nào.",
      "JOIN FETCH lấy luôn quan hệ trong một query. Nhưng fetch đồng thời nhiều collection gây tích Đề-các (MultipleBagFetchException hoặc dữ liệu trùng lặp), và không phân trang được trong DB. Batch fetching nạp quan hệ theo lô (WHERE id IN (...)), nên số query thành 1 + N/batch, kết hợp tốt với phân trang.",
      "Phát hiện sớm: bật log SQL trong môi trường dev, dùng thư viện đếm số query trong test (như datasource-proxy) để fail test khi vượt ngưỡng, và xem số query mỗi request trong APM.",
    ],
    example: String.raw`@Query("select o from Order o join fetch o.customer where o.status = :status")
List<Order> findWithCustomer(@Param("status") Status status);

// hoặc
@EntityGraph(attributePaths = "customer")
List<Order> findByStatus(Status status);`,
    followUps: [
      {
        question: "Vì sao FetchType.EAGER không phải là cách chữa N+1?",
        answer: "EAGER vẫn có thể nạp bằng query riêng cho từng entity, và luôn nạp quan hệ ở mọi nơi kể cả khi không cần, làm mọi truy vấn nặng hơn. Mặc định nên để LAZY rồi fetch có chủ đích theo từng use case.",
      },
      {
        question: "hibernate.default_batch_fetch_size giải quyết N+1 thế nào?",
        answer: "Khi truy cập quan hệ lazy của một entity, Hibernate nạp luôn quan hệ đó cho tới N entity khác đang có trong persistence context bằng một query WHERE id IN (...). Số query giảm từ 1 + N xuống 1 + N/batch, và vẫn phân trang được.",
      },
      {
        question: "Phát hiện N+1 tự động trong test thế nào?",
        answer: "Dùng datasource-proxy hay thư viện như Hypersistence Utils để đếm số câu lệnh SQL trong test và assert giới hạn trên, hoặc bật Hibernate statistics. Đưa vào test của các API danh sách quan trọng.",
      },
    ],
  },
  {
    id: "java-middle-36",
    level: "middle",
    section: "JPA & Hibernate",
    topics: ["jpa", "lazy-loading", "open-in-view"],
    question: "LazyInitializationException xảy ra khi nào? Vì sao bật open-in-view để 'chữa' là không nên?",
    answer: "Nó xảy ra khi truy cập một quan hệ lazy sau khi session hoặc transaction đã đóng, ví dụ trong controller hay lúc serialize JSON. Open-in-view giữ session mở suốt request nên lỗi biến mất, nhưng nó che giấu N+1 và giữ connection lâu hơn cần thiết.",
    explanation: [
      "Spring Boot bật spring.jpa.open-in-view mặc định, kèm một cảnh báo trong log. Khi bật, Jackson serialize entity có thể kích hoạt hàng chục query lazy ngay ở tầng view, ngoài transaction, mà không ai nhìn thấy trong code service.",
      "Cách đúng: tầng service nạp đủ dữ liệu cần thiết (fetch join hoặc entity graph) và trả về DTO đã được map. Controller không nhận entity. Ranh giới truy cập dữ liệu khi đó rõ ràng, và serialize JSON không bao giờ chạm DB.",
      "Tắt open-in-view ngay từ đầu dự án (spring.jpa.open-in-view=false) để các lỗi lazy lộ ra sớm. Tắt nó trên một dự án lớn đã chạy lâu là việc khó, vì nhiều đường code ngầm phụ thuộc vào session mở.",
    ],
    followUps: [
      {
        question: "spring.jpa.open-in-view nên bật hay tắt?",
        answer: "Nên tắt. Nó giữ kết nối DB suốt request (kể cả lúc render view hay serialize JSON), che giấu N+1 và LazyInitializationException. Tắt từ đầu dự án để buộc tầng service nạp đủ dữ liệu.",
      },
      {
        question: "@Transactional ở controller để tránh LazyInitializationException có tốt không?",
        answer: "Không, nó kéo dài transaction và kết nối qua cả tầng web, giống hệt vấn đề của open-in-view. Đúng hơn là service trả về DTO đã có đủ dữ liệu cần thiết.",
      },
      {
        question: "Hibernate.initialize() dùng khi nào?",
        answer: "Khi cần nạp một quan hệ lazy trong transaction trước khi trả entity ra ngoài, mà không viết lại query. Tiện cho trường hợp lẻ, nhưng nhiều chỗ như vậy thường cho thấy nên dùng fetch join hay entity graph.",
      },
    ],
  },
  {
    id: "java-middle-37",
    level: "middle",
    section: "JPA & Hibernate",
    topics: ["jpa", "optimistic-locking", "version"],
    question: "Optimistic locking với @Version trong JPA hoạt động thế nào?",
    answer: "Entity có một cột version. Mỗi lần UPDATE, Hibernate thêm điều kiện WHERE version = <giá trị lúc đọc> và tăng version lên. Nếu không có hàng nào được cập nhật (người khác đã sửa trước), nó ném OptimisticLockException để application xử lý xung đột.",
    explanation: [
      "Phù hợp khi xung đột hiếm, ví dụ hai admin cùng sửa một sản phẩm. Không giữ lock trong DB nên không chặn ai, kể cả khi người dùng mất vài phút để sửa form.",
      "Với API REST, version phải đi kèm dữ liệu gửi cho client (trong body hoặc ETag) và quay lại khi cập nhật (If-Match). Nếu server đọc lại entity mới rồi mới áp thay đổi, thì version luôn là mới nhất và cơ chế này không bảo vệ được gì.",
      "Khi gặp xung đột: với thao tác tự động có thể retry (đọc lại, áp lại thay đổi), còn với thao tác của người dùng thì trả 409 Conflict để họ tải lại và quyết định. Với xung đột thường xuyên (counter nóng) thì optimistic locking gây retry liên tục, nên dùng atomic update hoặc pessimistic lock.",
    ],
    example: String.raw`@Entity
class Product {
  @Id Long id;
  String name;
  @Version long version;
}
// UPDATE product SET name=?, version=6 WHERE id=? AND version=5`,
    followUps: [
      {
        question: "Optimistic locking trong JPA có bảo vệ khỏi lost update khi cập nhật bằng câu JPQL bulk không?",
        answer: "Không. Bulk update bỏ qua @Version, nên phải tự tăng version trong câu lệnh (SET version = version + 1) và thêm điều kiện version nếu cần bảo vệ.",
      },
      {
        question: "LockModeType.OPTIMISTIC_FORCE_INCREMENT dùng khi nào?",
        answer: "Khi thay đổi một phần của aggregate (thêm OrderLine) mà không sửa field nào của root, vẫn muốn tăng version của root để các thay đổi đồng thời trên aggregate bị phát hiện.",
      },
      {
        question: "PESSIMISTIC_WRITE trong JPA sinh ra câu SQL gì?",
        answer: "SELECT ... FOR UPDATE (cú pháp tùy DB). Có thể đặt timeout qua hint jakarta.persistence.lock.timeout. Chỉ có tác dụng trong transaction, và giữ khóa tới khi transaction kết thúc.",
      },
    ],
  },
  {
    id: "java-middle-38",
    level: "middle",
    section: "JPA & Hibernate",
    topics: ["jpa", "dto-projection", "pagination", "fetch-join"],
    question: "Khi nào nên truy vấn thẳng ra DTO projection thay vì nạp entity? Vì sao phân trang kết hợp JOIN FETCH collection gây cảnh báo HHH000104 và có thể làm sập bộ nhớ, và cách phân trang đúng?",
    answer: "DTO projection (select new OrderSummary(...), interface projection, hay native query ánh xạ DTO) chỉ lấy đúng các cột cần, không qua persistence context và dirty checking, nên nhanh và nhẹ cho màn hình chỉ đọc. Entity dành cho use case cần sửa đổi và bảo vệ quy tắc nghiệp vụ. JOIN FETCH một collection kèm phân trang khiến Hibernate không thể LIMIT trong SQL (mỗi entity cha tương ứng nhiều hàng), nên nạp toàn bộ kết quả vào bộ nhớ rồi phân trang trong Java và log HHH000104. Cách đúng là phân trang trên id trước rồi fetch theo danh sách id, hoặc dùng batch fetching.",
    explanation: [
      "Với bảng hàng triệu đơn hàng, một API danh sách dùng findAll(pageable) kèm JOIN FETCH items có thể nạp cả triệu hàng vào bộ nhớ chỉ để trả 20 đơn. Hibernate 6 có thể ném lỗi thay vì chỉ cảnh báo khi bật hibernate.query.fail_on_pagination_over_collection_fetch, nên bật để phát hiện sớm.",
      "Cách hai bước: truy vấn 1 lấy danh sách id theo điều kiện, sắp xếp và phân trang (dùng được index, LIMIT trong SQL). Truy vấn 2 nạp các entity đó kèm JOIN FETCH theo WHERE id IN (...), rồi sắp lại theo thứ tự của truy vấn 1. Hoặc đơn giản hơn: phân trang entity cha bình thường và để batch fetching nạp collection theo lô.",
      "Projection còn tránh được N+1 vì truy vấn chỉ đọc đúng những gì màn hình cần, kể cả các cột từ bảng liên quan qua JOIN. Spring Data hỗ trợ interface projection và class-based DTO. Chú ý interface projection lồng nhau có thể vẫn nạp entity đầy đủ bên dưới.",
    ],
    example: String.raw`// Bước 1: phân trang trên id (LIMIT trong SQL)
@Query("select o.id from Order o where o.customerId = :cid order by o.createdAt desc")
List<Long> findIds(@Param("cid") long cid, Pageable page);

// Bước 2: nạp đủ dữ liệu cho đúng các id đó
@Query("select distinct o from Order o join fetch o.items where o.id in :ids")
List<Order> findWithItems(@Param("ids") List<Long> ids);

// Hoặc chỉ cần hiển thị: DTO projection
@Query("select new com.shop.OrderSummary(o.id, o.total, o.status, c.name) " +
       "from Order o join o.customer c where o.customerId = :cid")
Page<OrderSummary> findSummaries(@Param("cid") long cid, Pageable page);`,
    followUps: [
      {
        question: "Page của Spring Data tốn thêm một truy vấn nào?",
        answer: "Page cần tổng số phần tử nên chạy thêm một câu COUNT, có thể rất chậm trên bảng lớn. Dùng Slice (chỉ biết có trang tiếp theo hay không) hay keyset pagination khi không cần tổng số.",
      },
      {
        question: "MultipleBagFetchException là gì?",
        answer: "Hibernate không cho JOIN FETCH đồng thời hai collection kiểu List (bag) vì kết quả là tích Đề-các không thể ánh xạ ngược chính xác. Đổi một collection sang Set (vẫn tạo tích Đề-các, chỉ hợp khi nhỏ), hay fetch từng collection bằng truy vấn riêng hoặc batch fetching.",
      },
      {
        question: "Interface projection có luôn hiệu quả không?",
        answer: "Projection đóng (chỉ getter ánh xạ trực tiếp cột) được tối ưu thành SELECT đúng các cột. Projection mở dùng @Value với biểu thức SpEL buộc Spring nạp cả entity rồi mới tính toán, mất lợi thế về hiệu năng.",
      },
    ],
  },
  {
    id: "java-senior-06",
    level: "senior",
    section: "JPA & Hibernate",
    topics: ["jpa", "bulk-update", "persistence-context"],
    question: "Vì sao bulk update qua JPQL hoặc native SQL cần cẩn thận với persistence context?",
    answer: "UPDATE/DELETE dạng bulk chạy thẳng xuống DB, bỏ qua persistence context. Các entity đã nạp trong session vẫn giữ giá trị cũ, nên code đọc tiếp sẽ thấy dữ liệu lỗi thời, và dirty checking còn có thể ghi đè lại giá trị cũ lên DB.",
    explanation: [
      "Ví dụ: nạp order (status = NEW), chạy UPDATE Order SET status = 'CANCELLED' WHERE ..., rồi order.setNote(\"x\"). Khi flush, Hibernate ghi lại toàn bộ cột (hoặc các cột thay đổi theo snapshot cũ), và có thể đè status trở lại. Kết quả phụ thuộc cấu hình, rất khó lường.",
      "Spring Data có @Modifying(clearAutomatically = true, flushAutomatically = true): flush các thay đổi đang chờ trước khi chạy bulk, rồi clear context sau đó. Sau khi clear, mọi entity đã nạp trước đó trở thành detached, nên phải nạp lại nếu cần dùng.",
      "Bulk update cũng bỏ qua callback (@PreUpdate), listener auditing, @Version và cache cấp 2. Hãy cập nhật version thủ công trong câu lệnh nếu cần, và chủ động invalidate cache. Đổi lại, bulk update nhanh hơn rất nhiều so với nạp từng entity để sửa.",
    ],
    followUps: [
      {
        question: "@Modifying(clearAutomatically = true) có tác dụng phụ gì?",
        answer: "Sau khi clear, mọi entity đã nạp trước đó trong transaction trở thành detached. Thay đổi chưa flush trên chúng bị mất nếu không bật flushAutomatically. Truy cập quan hệ lazy của chúng có thể gây LazyInitializationException.",
      },
      {
        question: "Bulk update bỏ qua những cơ chế nào của JPA?",
        answer: "Persistence context, callback (@PreUpdate), entity listener (auditing như @LastModifiedDate), @Version, cascade, và cache cấp 2. Phải tự xử lý những gì cần thiết, như tự cập nhật updated_at hay xóa cache.",
      },
      {
        question: "Khi nào nên dùng bulk update thay vì nạp và sửa từng entity?",
        answer: "Khi cập nhật số lượng lớn hàng theo một quy tắc đơn giản (đánh dấu hết hạn mọi voucher quá ngày), nơi nạp từng entity sẽ tốn hàng nghìn câu lệnh và nhiều bộ nhớ. Logic nghiệp vụ phức tạp cho từng entity thì vẫn nên đi qua domain model.",
      },
    ],
  },
  {
    id: "java-senior-25",
    level: "senior",
    section: "JPA & Hibernate",
    topics: ["jpa", "entity", "equals", "hashcode"],
    question: "Nên implement equals() và hashCode() cho JPA entity thế nào?",
    answer: "Không dùng mặc định của Lombok @Data hay @EqualsAndHashCode trên mọi field. Hãy dựa trên business key bất biến nếu có. Nếu chỉ có id sinh tự động: equals so sánh id (và id phải khác null), còn hashCode trả về một hằng số theo class, để giá trị không đổi trước và sau khi persist.",
    explanation: [
      "Vấn đề: id do DB sinh là null trước khi persist. Nếu hashCode dựa trên id, entity được thêm vào HashSet trước khi lưu sẽ 'lạc' bucket sau khi được gán id. Nếu dựa trên mọi field, sửa field cũng làm lạc bucket, và còn kích hoạt nạp lazy (hoặc LazyInitializationException) chỉ vì gọi hashCode.",
      "hashCode hằng số theo class nghe có vẻ tệ, nhưng các collection entity thường nhỏ, nên chấp nhận được để đổi lấy tính đúng đắn. Một lựa chọn khác là sinh id ở application (UUID v7) ngay khi tạo object, khi đó id có từ đầu và có thể dùng cho cả equals lẫn hashCode.",
      "Cũng chú ý proxy của Hibernate: dùng instanceof hoặc so sánh Hibernate.getClass() thay vì getClass() == o.getClass(), vì proxy là một subclass. Lombok @ToString trên quan hệ hai chiều còn gây đệ quy vô hạn hoặc nạp lazy ngoài ý muốn.",
    ],
    followUps: [
      {
        question: "Lombok @Data trên entity gây những vấn đề gì?",
        answer: "equals và hashCode dùng mọi field (gồm cả quan hệ lazy và id có thể null), toString in mọi field nên có thể nạp lazy hay đệ quy vô hạn với quan hệ hai chiều, và setter cho mọi field phá vỡ đóng gói. Dùng @Getter, chỉ setter cần thiết, và tự viết equals, hashCode.",
      },
      {
        question: "Sinh id ở application (UUID v7) giúp gì cho equals và hashCode?",
        answer: "Id có từ lúc tạo object, trước khi persist, và không bao giờ đổi, nên equals và hashCode dựa trên id ổn định suốt vòng đời. Còn giúp tạo nhiều entity liên quan trong một lần và hỗ trợ idempotency.",
      },
      {
        question: "Vì sao entity trong HashSet trước khi persist có thể 'biến mất' sau khi persist?",
        answer: "Nếu hashCode dựa trên id do DB sinh, trước persist id là null (một hashCode), sau persist có id (hashCode khác), nên entity nằm sai bucket và contains hay remove không tìm thấy nó.",
      },
    ],
  },
  {
    id: "java-senior-26",
    level: "senior",
    section: "JPA & Hibernate",
    topics: ["jpa", "batch-insert", "performance"],
    question: "Vì sao saveAll() 10.000 entity vẫn chậm dù đã bật hibernate.jdbc.batch_size?",
    answer: "Thường do id dùng GenerationType.IDENTITY: Hibernate phải chạy INSERT ngay để lấy id, nên JDBC batching bị tắt. Ngoài ra còn có persistence context phình to và driver không ghép câu lệnh. Hãy dùng SEQUENCE với allocationSize phù hợp, flush rồi clear theo lô, và bật reWriteBatchedInserts (PostgreSQL) hoặc rewriteBatchedStatements (MySQL).",
    explanation: [
      "Với IDENTITY, giá trị id chỉ có sau khi INSERT. Hibernate cần id ngay để quản lý entity, nên mỗi lần persist là một round-trip riêng. Với SEQUENCE và allocationSize = 50, Hibernate lấy trước 50 id trong một lần gọi, rồi gom INSERT thành batch.",
      "Đặt thêm hibernate.order_inserts=true để gom INSERT cùng bảng khi có nhiều loại entity. Trong vòng lặp, cứ mỗi batch_size phần tử thì gọi entityManager.flush() và clear(), để bộ nhớ và chi phí dirty checking không tăng tuyến tính.",
      "Với vài trăm nghìn tới hàng triệu hàng, JPA có lẽ không phải công cụ phù hợp. JdbcTemplate.batchUpdate, COPY của PostgreSQL, hoặc LOAD DATA của MySQL nhanh hơn hàng chục lần. Dùng đúng công cụ cho ingest dữ liệu lớn.",
    ],
    followUps: [
      {
        question: "allocationSize của sequence ảnh hưởng gì?",
        answer: "Hibernate lấy trước một khối id (ví dụ 50) trong một lần gọi sequence rồi cấp dần trong bộ nhớ, giảm round-trip. Sequence trong DB phải có INCREMENT BY khớp với allocationSize, nếu không có thể trùng id hay thủng số lớn.",
      },
      {
        question: "reWriteBatchedInserts của driver PostgreSQL làm gì?",
        answer: "Ghép nhiều câu INSERT trong một batch JDBC thành một câu INSERT nhiều giá trị, giảm số round-trip và tăng tốc nhiều lần. Tương tự rewriteBatchedStatements=true của MySQL Connector/J.",
      },
      {
        question: "Khi nào nên bỏ JPA và dùng COPY của PostgreSQL?",
        answer: "Khi nạp hàng trăm nghìn tới hàng triệu hàng (import file, đồng bộ dữ liệu). COPY nhanh hơn INSERT theo lô hàng chục lần. Có thể dùng CopyManager của driver JDBC ngay trong ứng dụng Java.",
      },
    ],
  },

  // ---------- 7. Production readiness ----------
  {
    id: "java-middle-14",
    level: "middle",
    section: "Production readiness",
    topics: ["http-client", "timeout", "resilience"],
    question: "Vì sao HTTP client bắt buộc phải đặt connect timeout và read timeout?",
    answer: "Nhiều client mặc định không có timeout hoặc chờ vô hạn. Khi downstream treo, thread của bạn treo theo, pool cạn dần, và sự cố lan sang chính service của bạn. Connect timeout giới hạn thời gian thiết lập kết nối, read timeout giới hạn thời gian chờ dữ liệu.",
    explanation: [
      "Một downstream chậm còn nguy hiểm hơn một downstream chết: chết thì lỗi trả về nhanh, còn chậm thì giữ tài nguyên. 200 thread × 60 giây chờ là service ngừng nhận request mới. Đây là kiểu cascading failure kinh điển.",
      "Chọn giá trị dựa trên SLO và latency thực tế của downstream (khoảng p99.9 cộng một chút biên), không phải số tròn tùy ý. Connect timeout thường ngắn (khoảng 1 giây), read timeout tùy loại endpoint. Thêm tổng deadline cho cả request vì read timeout chỉ tính giữa hai gói dữ liệu, một response nhỏ giọt có thể kéo dài mãi.",
      "Đặt thêm timeout khi lấy connection từ connection pool của HTTP client. Kết hợp với retry có giới hạn và circuit breaker (Resilience4j) để khi downstream có vấn đề thì service lỗi nhanh và tự phục hồi.",
    ],
    example: String.raw`HttpClient client = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(1))
    .build();
HttpRequest req = HttpRequest.newBuilder(uri)
    .timeout(Duration.ofSeconds(3))   // tổng thời gian chờ response
    .build();`,
    followUps: [
      {
        question: "Read timeout có giới hạn tổng thời gian của request không?",
        answer: "Không, read timeout tính thời gian chờ giữa hai lần nhận dữ liệu. Server gửi từng byte chậm có thể kéo dài request mãi. Cần thêm timeout tổng (HttpRequest.timeout của Java HttpClient, hay deadline ở tầng ứng dụng).",
      },
      {
        question: "Connection pool của HTTP client cần cấu hình gì?",
        answer: "Số kết nối tối đa tổng và theo host, timeout khi lấy kết nối từ pool, thời gian sống tối đa của kết nối (để cân bằng lại khi DNS hay backend thay đổi), và idle timeout ngắn hơn của server hay load balancer phía bên kia.",
      },
      {
        question: "Chọn giá trị timeout dựa trên gì?",
        answer: "Latency thực tế của downstream (khoảng p99.9 cộng biên), SLO của chính bạn, và thời gian còn lại của request gốc. Đo latency của từng dependency và xem lại timeout khi chúng thay đổi.",
      },
    ],
  },
  {
    id: "java-middle-12",
    level: "middle",
    section: "Production readiness",
    topics: ["testing", "unit-test", "integration-test"],
    question: "Unit test và integration test khác nhau ở điểm chính nào? Mỗi loại bắt được lỗi gì?",
    answer: "Unit test kiểm tra một đơn vị logic tách biệt (dependency được giả lập), chạy rất nhanh và chỉ rõ chỗ hỏng. Integration test chạy các thành phần thật với nhau (DB, Spring context, HTTP), bắt lỗi ở chỗ ghép nối như mapping, SQL, cấu hình, transaction.",
    explanation: [
      "Unit test bắt lỗi logic nghiệp vụ: tính giá, chuyển trạng thái, các trường hợp biên. Nhưng nó không biết câu JPQL sai cú pháp, cột bị map sai tên, @Transactional không có tác dụng, hay JSON serialize sai định dạng ngày.",
      "Integration test với Testcontainers chạy PostgreSQL hoặc Kafka thật trong Docker. Đáng tin hơn nhiều so với H2, vì H2 khác PostgreSQL ở cú pháp, kiểu dữ liệu, và hành vi lock. Dùng test slice (@DataJpaTest, @WebMvcTest) để chỉ nạp phần context cần thiết, giữ tốc độ chấp nhận được.",
      "Mock quá nhiều trong unit test sẽ làm test chỉ kiểm tra rằng code gọi mock đúng thứ tự, nên vỡ mỗi khi refactor mà không bắt được lỗi thật. Mock ở ranh giới hệ thống (HTTP client, clock), còn domain thì dùng object thật.",
    ],
    followUps: [
      {
        question: "Mock những gì trong unit test là hợp lý?",
        answer: "Ranh giới hệ thống (HTTP client tới dịch vụ ngoài, clock, random, message broker), không mock domain object hay value object. Test quá nhiều mock chỉ kiểm tra rằng code gọi mock đúng thứ tự và vỡ mỗi khi refactor.",
      },
      {
        question: "Testcontainers có làm test chậm không?",
        answer: "Khởi động container mất vài giây. Dùng chung một container cho cả bộ test (singleton container, hay reuse), dùng transaction rollback hoặc dọn dữ liệu giữa các test. Đổi lại độ tin cậy cao hơn nhiều so với H2.",
      },
      {
        question: "Test pyramid còn đúng với microservices không?",
        answer: "Ý tưởng chính vẫn đúng: nhiều test nhanh và cô lập, ít test chậm và tích hợp rộng. Nhiều đội ưu tiên integration test trong phạm vi một service (với DB thật) nhiều hơn, vì chúng bắt được nhiều lỗi thật mà vẫn đủ nhanh.",
      },
    ],
  },
  {
    id: "java-middle-39",
    level: "middle",
    section: "Production readiness",
    topics: ["spring-testing", "test-slices", "testcontainers", "context-caching"],
    question: "Tổ chức test cho ứng dụng Spring Boot thế nào để vừa đáng tin vừa nhanh: @SpringBootTest hay test slice (@WebMvcTest, @DataJpaTest), Testcontainers, và vì sao context caching quyết định tốc độ của cả bộ test?",
    answer: "Unit test thuần (không Spring) cho logic domain. Test slice nạp một phần context: @WebMvcTest cho tầng web với MockMvc (service được mock), @DataJpaTest cho repository với database thật qua Testcontainers. @SpringBootTest nạp toàn bộ context cho một số test tích hợp quan trọng. Spring cache context giữa các test có cùng cấu hình. Mỗi tổ hợp @MockBean (nay là @MockitoBean), profile hay property khác nhau tạo một context mới, có thể làm bộ test chậm gấp nhiều lần.",
    explanation: [
      "@DataJpaTest mặc định thay database bằng H2 nhúng, dễ cho kết quả sai lệch với PostgreSQL thật. Dùng @AutoConfigureTestDatabase(replace = NONE) kèm Testcontainers. Spring Boot 3.1 trở lên có @ServiceConnection tự cấu hình kết nối từ container.",
      "Context caching: Spring giữ context đã tạo theo 'khóa cấu hình' và dùng lại cho test sau có cùng khóa. Mỗi test class khai báo @MockitoBean khác nhau, hay @TestPropertySource riêng, tạo ra một context riêng phải khởi động lại từ đầu. Gom các mock vào một lớp cấu hình test chung giúp nhiều test dùng lại cùng context. @DirtiesContext buộc tạo lại context, chỉ dùng khi thật sự cần.",
      "Dữ liệu giữa các test: @Transactional trên test tự rollback sau mỗi test (tiện nhưng che giấu lỗi chỉ xảy ra khi commit, như constraint deferred hay hành vi của transaction mới), hay dọn dữ liệu tường minh. Test luồng có giao dịch bất đồng bộ (@Async, consumer Kafka) cần chờ có điều kiện (Awaitility), không dùng Thread.sleep.",
    ],
    followUps: [
      {
        question: "Vì sao test với @Transactional có thể pass nhưng code thật lỗi?",
        answer: "Mọi thao tác trong test và code dưới test nằm chung một transaction rồi rollback, nên không bao giờ commit thật: lỗi chỉ xuất hiện khi flush hay commit (vi phạm constraint, LazyInitializationException sau khi transaction đóng) không lộ ra. Với luồng quan trọng, nên có test commit thật rồi dọn dữ liệu.",
      },
      {
        question: "Awaitility giúp gì khi test code bất đồng bộ?",
        answer: "Chờ cho tới khi một điều kiện đúng (bản ghi xuất hiện trong DB, message được xử lý) với timeout và khoảng poll, thay vì sleep một khoảng cố định. Test nhanh hơn khi điều kiện đạt sớm và ổn định hơn khi hệ thống chậm.",
      },
      {
        question: "Test tầng web bằng MockMvc khác chạy server thật (RANDOM_PORT) thế nào?",
        answer: "MockMvc gọi DispatcherServlet trực tiếp, không qua mạng, nhanh và đủ cho kiểm tra controller, validation, serialize. Server thật kiểm tra thêm bộ lọc servlet, cấu hình Tomcat, nén, và hành vi HTTP thật, dùng cho số ít test end-to-end trong service.",
      },
    ],
  },
  {
    id: "java-senior-08",
    level: "senior",
    section: "Production readiness",
    topics: ["retry", "resilience", "retry-storm"],
    question: "Khi nào retry làm incident tệ hơn?",
    answer: "Khi downstream đang quá tải: retry nhân lưu lượng lên đúng lúc nó yếu nhất (retry storm). Retry lồng nhiều tầng nhân số lần thử theo cấp số nhân. Retry lỗi không thể phục hồi (4xx) là vô ích. Retry thao tác không idempotent có thể tạo trùng lặp như trừ tiền hai lần.",
    explanation: [
      "Ba tầng service mỗi tầng retry 3 lần thì một lỗi ở đáy thành 27 request. Chỉ nên retry ở một tầng, thường là gần client nhất hoặc ở tầng có ngữ cảnh tốt nhất. Các tầng còn lại fail fast.",
      "Retry an toàn cần: exponential backoff kèm jitter để các client không retry đồng loạt, giới hạn số lần và tổng thời gian (theo deadline của request gốc), chỉ retry lỗi tạm thời (timeout, 503, connection reset), và retry budget (ví dụ tối đa 10% so với số request bình thường).",
      "Kết hợp circuit breaker: khi tỉ lệ lỗi vượt ngưỡng thì ngừng gọi hẳn trong một khoảng thời gian, cho downstream hồi phục. Thao tác ghi phải có idempotency key thì mới retry an toàn được.",
    ],
    followUps: [
      {
        question: "Retry budget là gì?",
        answer: "Giới hạn tỉ lệ request retry so với request bình thường (ví dụ tối đa 10%). Khi downstream gặp sự cố diện rộng, retry không nhân tải lên nhiều lần mà bị cắt ở mức budget.",
      },
      {
        question: "Resilience4j kết hợp retry, circuit breaker, timeout theo thứ tự nào?",
        answer: "Thứ tự bọc quan trọng: thường retry nằm ngoài circuit breaker (để circuit breaker thấy từng lần thử), và time limiter bọc từng lời gọi. Cấu hình sai thứ tự có thể khiến retry không bao giờ dừng khi mạch đã mở, hay circuit breaker không bao giờ mở.",
      },
      {
        question: "Vì sao retry lỗi 4xx thường vô ích?",
        answer: "4xx nghĩa là request có vấn đề (sai dữ liệu, không có quyền, không tìm thấy), gửi lại y hệt sẽ cho cùng kết quả. Ngoại lệ là 408 (timeout), 429 (quá nhiều request, tôn trọng Retry-After), và đôi khi 409 khi xung đột là tạm thời.",
      },
    ],
  },
  {
    id: "java-senior-07",
    level: "senior",
    section: "Production readiness",
    topics: ["idempotency", "api-design"],
    question: "Triển khai idempotency key cho API POST (ví dụ tạo thanh toán) theo nguyên tắc nào?",
    answer: "Client gửi một key duy nhất cho mỗi ý định (header Idempotency-Key). Server lưu key cùng fingerprint của request và kết quả, ràng buộc unique trên key. Request lặp lại với cùng key thì trả lại đúng kết quả cũ. Cùng key nhưng payload khác thì trả 422. Request trùng đang chạy dở thì trả 409.",
    explanation: [
      "Luồng: (1) INSERT key với trạng thái processing (unique constraint chặn bản ghi thứ hai đồng thời). (2) Thực thi nghiệp vụ. (3) Lưu response, đổi trạng thái sang completed. Lần sau tìm thấy key completed thì trả lại response đã lưu mà không chạy lại nghiệp vụ.",
      "Phạm vi key phải gắn với từng client hoặc tenant để tránh va chạm. Hãy đặt TTL (ví dụ 24 giờ) và dọn định kỳ. Lưu hash của request body để phát hiện client dùng lại key cho một yêu cầu khác.",
      "Khó nhất là khi nghiệp vụ gọi ra bên ngoài (cổng thanh toán). Nếu crash sau khi gọi nhưng trước khi lưu kết quả, request lại sẽ gọi lần hai. Hãy truyền chính idempotency key (hoặc key dẫn xuất từ nó) sang bên thứ ba nếu họ hỗ trợ, và có quy trình đối soát.",
    ],
    followUps: [
      {
        question: "Lưu idempotency key ở đâu: Redis hay database?",
        answer: "Database cùng transaction với nghiệp vụ là đúng nhất, vì việc ghi key và kết quả là nguyên tử với dữ liệu. Redis nhanh nhưng có thể mất key khi failover, dẫn tới xử lý trùng. Có thể dùng Redis làm lớp chặn nhanh phía trước DB.",
      },
      {
        question: "Request thứ hai đến trong khi request đầu cùng key đang xử lý thì trả gì?",
        answer: "Trả 409 Conflict (hay 425) báo đang xử lý, để client chờ rồi thử lại. Không được xử lý song song cả hai. Unique constraint trên key với trạng thái processing đảm bảo điều này.",
      },
      {
        question: "Idempotency key nên có phạm vi và thời hạn thế nào?",
        answer: "Gắn với client hay tenant (cùng key từ hai khách hàng là hai yêu cầu khác nhau), hết hạn sau khoảng 24 giờ, và lưu hash của request để phát hiện việc dùng lại key cho payload khác (trả 422).",
      },
    ],
  },
  {
    id: "java-senior-12",
    level: "senior",
    section: "Production readiness",
    topics: ["connection-pool", "database", "hikari"],
    question: "Vì sao tăng kích thước connection pool (HikariCP) có thể làm DB chậm hơn?",
    answer: "DB chỉ xử lý song song hiệu quả theo số core và khả năng I/O. Nhiều kết nối hoạt động hơn mức đó làm tăng context switch, lock contention và bộ nhớ trên DB. Thông lượng tổng giảm, latency tăng. Pool nhỏ có hàng đợi ở application thường nhanh hơn.",
    explanation: [
      "Thí nghiệm của HikariCP và Oracle cho thấy giảm pool từ hàng nghìn xuống vài chục kết nối làm latency giảm hàng chục lần. Request vẫn phải chờ, nhưng chờ ở application (rẻ) thay vì tranh nhau tài nguyên trong DB (đắt).",
      "Khi thấy chờ connection lâu (metric hikaricp_connections_pending), nguyên nhân thường không phải pool nhỏ mà là connection bị giữ quá lâu: transaction dài, gọi HTTP trong transaction, open-in-view, hay query chậm. Sửa những thứ đó trước.",
      "Nhớ nhân lên theo số instance: 30 pod × 20 kết nối = 600 kết nối vào một DB. Khi autoscale thì tổng số kết nối tăng theo, nên cần tính giới hạn trên của DB hoặc dùng một connection proxy như PgBouncer hay RDS Proxy.",
    ],
    followUps: [
      {
        question: "HikariCP có những cấu hình timeout nào quan trọng?",
        answer: "connectionTimeout (chờ lấy kết nối từ pool), maxLifetime (thời gian sống tối đa, nên ngắn hơn timeout của DB và mạng), idleTimeout, và leakDetectionThreshold (cảnh báo kết nối bị giữ quá lâu, giúp tìm chỗ quên đóng).",
      },
      {
        question: "leakDetectionThreshold giúp gì?",
        answer: "Log stack trace của nơi lấy kết nối khi kết nối bị giữ lâu hơn ngưỡng. Giúp tìm chính xác code quên đóng kết nối hay giữ transaction quá lâu, ví dụ gọi HTTP trong transaction.",
      },
      {
        question: "Pool tối thiểu (minimumIdle) có nên bằng maximumPoolSize không?",
        answer: "HikariCP khuyến nghị để bằng nhau (pool kích thước cố định) để tránh chi phí tạo kết nối khi tải tăng đột biến. Với nhiều instance và DB giới hạn kết nối, có thể để nhỏ hơn nhưng phải chấp nhận độ trễ khi mở rộng.",
      },
    ],
  },
  {
    id: "java-senior-11",
    level: "senior",
    section: "Production readiness",
    topics: ["observability", "tracing", "opentelemetry"],
    question: "Distributed tracing trả lời được câu hỏi gì mà log đơn lẻ khó trả lời?",
    answer: "Một request đi qua những service nào, mất bao lâu ở từng bước, bước nào nằm trên critical path, gọi tuần tự hay song song, và lỗi bắt nguồn từ đâu. Trace ghép các span có quan hệ cha-con thành một cây thời gian cho toàn bộ request.",
    explanation: [
      "Với log đơn lẻ, bạn thấy service A chậm 2 giây nhưng không biết là do A hay do dependency nào của A. Trace cho thấy ngay: 1,8 giây nằm trong span gọi service C, và C bị chậm vì gọi DB 40 lần (N+1).",
      "OpenTelemetry là chuẩn chung: SDK hoặc Java agent tự tạo span cho HTTP, JDBC, Kafka, rồi truyền context qua header W3C traceparent. Gắn trace id vào log (qua MDC) để từ một trace chậm nhảy ngay sang log liên quan, và ngược lại.",
      "Vận hành: sampling (head-based theo tỉ lệ, hoặc tail-based giữ lại mọi trace lỗi hay chậm) để kiểm soát chi phí. Đặt tên span ổn định, có ý nghĩa, và không đưa dữ liệu nhạy cảm vào attribute.",
    ],
    followUps: [
      {
        question: "Head-based và tail-based sampling khác nhau thế nào?",
        answer: "Head-based quyết định giữ hay bỏ trace ngay từ đầu (theo tỉ lệ), đơn giản nhưng có thể bỏ sót trace lỗi hay chậm. Tail-based chờ trace hoàn thành rồi mới quyết định (giữ mọi trace lỗi hay chậm), chính xác hơn nhưng cần collector giữ dữ liệu trong bộ nhớ.",
      },
      {
        question: "Java agent của OpenTelemetry tự động instrument những gì?",
        answer: "HTTP server và client, JDBC, các client Kafka và Redis, gRPC, framework phổ biến (Spring, Servlet), mà không sửa code. Vẫn nên thêm span thủ công cho các bước nghiệp vụ quan trọng và thuộc tính như id đơn hàng.",
      },
      {
        question: "Đặt tên span thế nào cho tốt?",
        answer: "Ổn định và có cardinality thấp: GET /orders/{id} thay vì GET /orders/123, tên thao tác nghiệp vụ (charge-payment) thay vì tên hàm nội bộ thay đổi theo refactor. Giá trị cụ thể đưa vào attribute.",
      },
    ],
  },
  {
    id: "java-senior-19",
    level: "senior",
    section: "Production readiness",
    topics: ["observability", "correlation-id", "context-propagation"],
    question: "Correlation id hay trace context cần được truyền qua những đâu? Một dòng log tốt cho request lỗi cần chứa gì để điều tra nhanh trong hệ thống nhiều service?",
    answer: "Qua mọi ranh giới: HTTP header giữa các service, header hoặc metadata của message (Kafka, RabbitMQ), sang thread khác (executor, CompletableFuture, @Async), vào job được lên lịch từ request gốc, và vào mọi dòng log thông qua MDC.",
    explanation: [
      "Chỗ hay đứt nhất là ranh giới bất đồng bộ. Request đặt MDC trên thread HTTP, nhưng task chạy trên executor khác sẽ log không có id. Cần TaskDecorator hoặc context propagation của Micrometer hay OpenTelemetry để sao chép context sang thread mới.",
      "Với message queue: producer đặt traceparent vào header, consumer đọc ra và tạo span con hoặc span liên kết. Nhờ vậy một luồng 'đặt hàng → thanh toán → gửi email' qua ba service và hai topic vẫn truy vết được như một câu chuyện.",
      "Ở biên ngoài: nhận id từ client nếu đáng tin (hoặc tự sinh mới), và trả lại trong response header để bộ phận hỗ trợ có thể hỏi người dùng mã lỗi rồi tìm trong log ngay.",
      "Log có cấu trúc (JSON) nên gồm: thời gian, level, service, trace id và span id (qua MDC), định danh nghiệp vụ liên quan (orderId), thông điệp rõ ràng, loại lỗi kèm stack trace (truyền exception làm tham số cuối), và không chứa dữ liệu nhạy cảm. Dùng tham số kiểu log.error(\"Payment failed for order {}\", orderId, e) thay vì nối chuỗi.",
    ],
    followUps: [
      {
        question: "Chọn level log thế nào cho đúng?",
        answer: "ERROR cho lỗi cần người can thiệp, WARN cho bất thường đã tự xử lý được, INFO cho sự kiện nghiệp vụ quan trọng, DEBUG cho chi tiết khi điều tra. Log ERROR cho lỗi 4xx của client làm cảnh báo bị nhiễu và mọi người dần phớt lờ.",
      },
      {
        question: "Log có cấu trúc tốt hơn log dạng chuỗi tự do ở điểm nào?",
        answer: "Lọc và tổng hợp được theo field (orderId = 42, error_type), đếm và vẽ biểu đồ, không bị log injection qua ký tự xuống dòng, và công cụ phân tích không phải dùng regex để tách thông tin.",
      },
      {
        question: "Truyền trace context qua Kafka thế nào?",
        answer: "Producer đặt header traceparent theo chuẩn W3C (OpenTelemetry instrumentation tự làm), consumer đọc header và tạo span con hay span liên kết. Nhờ vậy một luồng qua nhiều service và topic vẫn được ghép thành một trace.",
      },
    ],
  },
  {
    id: "java-senior-14",
    level: "senior",
    section: "Production readiness",
    topics: ["testing", "contract-test", "microservices"],
    question: "Contract test giúp gì trong hệ thống microservice?",
    answer: "Contract test kiểm tra provider vẫn đáp ứng đúng những gì consumer thực sự dùng (endpoint, field, kiểu, mã lỗi), mà không cần dựng cả hệ thống để chạy end-to-end. Thay đổi phá vỡ consumer bị phát hiện ngay trong CI của provider, trước khi deploy.",
    explanation: [
      "Test end-to-end qua nhiều service chậm, dễ chập chờn, và khó chỉ ra ai làm hỏng. Unit test của provider thì không biết consumer phụ thuộc vào field nào. Contract nằm ở giữa: consumer ghi lại kỳ vọng (Pact), provider tự kiểm tra với các kỳ vọng đó.",
      "Consumer-driven contract còn cho provider biết field nào đang thực sự được dùng, để tự tin xóa field cũ khi không còn consumer nào cần, và biết chính xác ai sẽ bị ảnh hưởng khi thay đổi.",
      "Contract chỉ kiểm tra hình dạng và ngữ nghĩa cơ bản của giao tiếp, không thay được test logic nghiệp vụ. Áp dụng tương tự cho event và message, kết hợp schema registry có kiểm tra tương thích.",
    ],
    followUps: [
      {
        question: "Pact hoạt động thế nào ở mức quy trình?",
        answer: "Consumer viết test mô tả request nó gửi và response nó mong đợi, Pact sinh file contract và đẩy lên Pact Broker. CI của provider tải contract và kiểm tra provider thật đáp ứng. Lệnh can-i-deploy kiểm tra tương thích trước khi deploy.",
      },
      {
        question: "Contract test có thay được integration test không?",
        answer: "Không hoàn toàn. Contract test kiểm tra hình dạng giao tiếp giữa hai bên, không kiểm tra logic nghiệp vụ hay hành vi khi phụ thuộc thật (DB, broker). Hai loại bổ sung cho nhau.",
      },
      {
        question: "Contract test cho message (Kafka) làm thế nào?",
        answer: "Pact hỗ trợ message pact: consumer mô tả message nó cần, provider kiểm tra rằng code sinh message tạo ra đúng định dạng. Kết hợp schema registry với kiểm tra tương thích để bảo vệ ở tầng schema.",
      },
    ],
  },
  {
    id: "java-senior-10",
    level: "senior",
    section: "Production readiness",
    topics: ["api", "versioning", "compatibility"],
    question: "Làm sao thay đổi API (hoặc schema event) mà không làm hỏng client cũ?",
    answer: "Ưu tiên thay đổi tương thích ngược: chỉ thêm field tùy chọn, không xóa hay đổi nghĩa field đang dùng, và client phải bỏ qua field lạ. Thay đổi phá vỡ thì đi theo quy trình: thêm mới song song, đánh dấu deprecated, đo xem còn ai dùng, rồi mới gỡ cái cũ. Chỉ tạo version mới (/v2) khi thực sự cần.",
    explanation: [
      "Tương thích: thêm field mới vào response, thêm endpoint mới, thêm giá trị enum nếu client xử lý được giá trị lạ. Phá vỡ: đổi tên field, đổi kiểu (số sang chuỗi), biến field tùy chọn thành bắt buộc trong request, đổi ý nghĩa của mã lỗi.",
      "Phía Java: cấu hình Jackson FAIL_ON_UNKNOWN_PROPERTIES = false (Spring Boot đã đặt sẵn) để client không vỡ khi server thêm field. Với enum, cần một giá trị mặc định cho giá trị không biết (@JsonEnumDefaultValue).",
      "Ở phía server, theo dõi việc sử dụng theo client và version để biết khi nào gỡ được API cũ. Gửi thông báo deprecation qua header (Deprecation, Sunset) và qua tài liệu. Mobile app cũ có thể tồn tại nhiều năm, nên với chúng, việc gỡ API cần rất thận trọng.",
    ],
    followUps: [
      {
        question: "@JsonEnumDefaultValue giúp gì?",
        answer: "Khi server thêm giá trị enum mới mà client cũ chưa biết, Jackson ánh xạ giá trị lạ sang giá trị mặc định (UNKNOWN) thay vì ném lỗi deserialize. Cần bật READ_UNKNOWN_ENUM_VALUES_USING_DEFAULT_VALUE.",
      },
      {
        question: "Header Deprecation và Sunset dùng thế nào?",
        answer: "Server gửi Deprecation để báo endpoint đã lỗi thời, Sunset kèm ngày ngừng hoạt động, và Link tới tài liệu chuyển đổi. Client hay công cụ giám sát có thể phát hiện và cảnh báo, kết hợp theo dõi lưu lượng theo client để biết ai còn dùng.",
      },
      {
        question: "Thêm field bắt buộc vào request có phải thay đổi phá vỡ không?",
        answer: "Có, vì client cũ không gửi field đó sẽ bị từ chối. Thêm dưới dạng tùy chọn có giá trị mặc định, rồi chuyển thành bắt buộc sau khi mọi client đã cập nhật (hay ở version API mới).",
      },
    ],
  },
  {
    id: "java-senior-09",
    level: "senior",
    section: "Production readiness",
    topics: ["security", "deserialization"],
    question: "Vì sao deserialize dữ liệu không tin cậy là nguy hiểm, và phòng tránh thế nào?",
    answer: "Java native serialization (ObjectInputStream) và một số cấu hình JSON hoặc YAML có polymorphic typing cho phép dữ liệu đầu vào quyết định class nào được khởi tạo. Kẻ tấn công ghép các 'gadget' có sẵn trên classpath thành chuỗi để thực thi mã từ xa (RCE).",
    explanation: [
      "Nhiều lỗ hổng nghiêm trọng (Apache Commons Collections, các CVE của Jackson polymorphic, SnakeYAML) đều xuất phát từ việc deserialize dữ liệu người dùng gửi lên thành object tùy ý. Khi đó thậm chí không cần bug trong code của bạn, chỉ cần thư viện phù hợp nằm trên classpath.",
      "Phòng tránh: không dùng Java native serialization cho dữ liệu qua mạng. Dùng JSON với DTO có kiểu cụ thể. Không bật Jackson default typing (activateDefaultTyping). Nếu cần đa hình thì dùng @JsonTypeInfo kèm danh sách subtype được khai báo rõ. Dùng SafeConstructor của SnakeYAML (mặc định từ bản 2.0).",
      "Nếu bắt buộc phải dùng ObjectInputStream, đặt ObjectInputFilter (JEP 290) với allowlist class và giới hạn độ sâu, kích thước. Giữ thư viện luôn cập nhật, và quét dependency bằng OWASP Dependency-Check hay Dependabot.",
    ],
    followUps: [
      {
        question: "Jackson polymorphic deserialization an toàn thế nào?",
        answer: "Không bật activateDefaultTyping. Dùng @JsonTypeInfo với use = Id.NAME và khai báo rõ @JsonSubTypes, để chỉ những lớp con được liệt kê mới được tạo. Nếu bắt buộc dùng class name, cấu hình PolymorphicTypeValidator với allowlist.",
      },
      {
        question: "ObjectInputFilter dùng thế nào?",
        answer: "Đặt filter (toàn cục qua jdk.serialFilter hay cho từng stream) chỉ cho phép danh sách class xác định, giới hạn độ sâu, số tham chiếu, kích thước mảng. Class không nằm trong allowlist bị từ chối trước khi được khởi tạo.",
      },
      {
        question: "Gadget chain là gì?",
        answer: "Chuỗi các class hợp lệ có sẵn trên classpath mà khi được deserialize theo một cấu trúc dữ liệu cụ thể sẽ gọi lẫn nhau, cuối cùng thực thi lệnh tùy ý. Công cụ như ysoserial chứa các chuỗi có sẵn cho nhiều thư viện phổ biến.",
      },
    ],
  },
  {
    id: "java-senior-13",
    level: "senior",
    section: "Production readiness",
    topics: ["architecture", "modular-monolith", "bounded-context"],
    question: "Dấu hiệu nào cho thấy ranh giới module (bounded context) trong một monolith đang bị sai?",
    answer: "Một thay đổi nghiệp vụ nhỏ phải sửa nhiều module cùng lúc. Các module đọc ghi trực tiếp bảng của nhau. Có entity 'thần thánh' (User, Order) chứa field của mọi nghiệp vụ. Có vòng phụ thuộc giữa các package. Và các team liên tục giẫm chân nhau khi merge.",
    explanation: [
      "Ranh giới tốt thì mỗi module sở hữu dữ liệu của riêng nó và giao tiếp qua API rõ ràng (interface Java hoặc event nội bộ). Nếu billing JOIN thẳng vào bảng của inventory thì đó không phải hai module mà là một khối dính chặt.",
      "Có thể kiểm tra ranh giới bằng công cụ: ArchUnit viết test kiến trúc (package A không được phụ thuộc vào phần nội bộ của B), hoặc Spring Modulith xác minh cấu trúc module và tài liệu hóa các event giữa chúng.",
      "Sửa ranh giới trong monolith rẻ hơn nhiều so với tách microservice rồi mới phát hiện cắt sai, vì khi đó mỗi lần sửa thành một distributed transaction. Một modular monolith có ranh giới sạch là bước chuẩn bị tốt, và thường là đủ cho rất nhiều sản phẩm.",
    ],
    followUps: [
      {
        question: "Spring Modulith hỗ trợ gì cho modular monolith?",
        answer: "Xác minh cấu trúc module (module chỉ truy cập API công khai của module khác), test theo từng module, event nội bộ có cơ chế publication registry đảm bảo gửi, và sinh tài liệu về quan hệ giữa các module.",
      },
      {
        question: "Viết test kiến trúc bằng ArchUnit thế nào?",
        answer: "Viết rule như noClasses().that().resideInAPackage(\"..billing..\").should().dependOnClassesThat().resideInAPackage(\"..inventory.internal..\") và chạy như unit test trong CI. Vi phạm ranh giới bị phát hiện ngay trong PR.",
      },
      {
        question: "Một entity 'thần thánh' như User chứa field của mọi nghiệp vụ, tách thế nào?",
        answer: "Mỗi context giữ model riêng chỉ với những gì nó cần (Customer trong billing, Recipient trong shipping), liên kết với nhau qua id. Tách dần: tạo model mới cho một context, chuyển code của context đó sang dùng nó, rồi gỡ các field khỏi entity chung.",
      },
    ],
  },
]);
