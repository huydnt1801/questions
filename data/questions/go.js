// Go — thứ tự học: ngôn ngữ → concurrency → context → HTTP/API → database → testing → hiệu năng & vận hành.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Ngôn ngữ ----------
  {
    id: "go-middle-07",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["slice", "append", "aliasing"],
    question: "Slice trong Go được cấu tạo thế nào (con trỏ, len, cap) và khác array ra sao? Từ đó giải thích vì sao append có thể làm thay đổi dữ liệu của một slice khác một cách bất ngờ.",
    answer: "Vì hai slice có thể dùng chung một mảng nền. Nếu slice con còn cap trống, append ghi thẳng vào mảng nền đó và đè lên phần tử mà slice gốc (hoặc slice anh em) đang dùng.",
    explanation: [
      "Array có kích thước cố định là một phần của kiểu ([4]int khác [5]int) và được sao chép khi gán hay truyền vào hàm. Slice là một header 24 byte gồm con trỏ tới mảng nền, len (số phần tử đang dùng) và cap (sức chứa từ vị trí bắt đầu tới cuối mảng nền). Truyền slice chỉ sao chép header, nên hàm sửa phần tử thì caller thấy, nhưng append vượt cap thì trỏ sang mảng mới và caller không thấy.",
      "Hai slice có thể dùng chung một mảng nền. Nếu slice con còn cap trống, append ghi thẳng vào mảng nền đó và đè lên phần tử mà slice gốc đang dùng. Ví dụ a := []int{1, 2, 3, 4}; b := a[:2]; b = append(b, 99) làm a thành [1 2 99 4], không có lỗi hay cảnh báo nào.",
      "Cách phòng: dùng full slice expression a[low:high:max] để giới hạn cap (b := a[:2:2]) để append buộc cấp mảng mới, hoặc sao chép tường minh bằng slices.Clone. Quy tắc an toàn: hàm nhận slice không nên append vào nó rồi giả định caller không bị ảnh hưởng, và hàm muốn thay đổi slice của caller thì trả về slice mới.",
    ],
    example: String.raw`a := []int{1, 2, 3, 4}
b := a[:2]
b = append(b, 99)
fmt.Println(a) // [1 2 99 4]

c := a[:2:2]     // cap = 2
c = append(c, 7) // cấp mảng mới, a không đổi`,
    followUps: [
      {
        question: "nil slice và slice rỗng khác nhau thế nào?",
        answer: "Cả hai có len 0, append và range bình thường. Khác biệt chính: s == nil chỉ đúng với nil slice, và encoding/json mã hóa nil thành null còn slice rỗng thành []. API trả danh sách nên khởi tạo slice rỗng để client nhận [].",
      },
      {
        question: "append tăng cap theo quy tắc nào?",
        answer: "Khi vượt cap, runtime cấp mảng mới khoảng gấp đôi với slice nhỏ, và tăng chậm dần (khoảng 1,25 lần) với slice lớn, rồi làm tròn theo kích thước lớp cấp phát. Biết trước số phần tử thì dùng make([]T, 0, n) để tránh cấp phát và sao chép lặp lại.",
      },
      {
        question: "Vì sao xóa phần tử khỏi slice chứa con trỏ cần chú ý?",
        answer: "s = s[:len(s)-1] vẫn để con trỏ trong mảng nền, nên object đó không được GC thu hồi. Gán phần tử bị loại về nil trước khi cắt, hoặc dùng slices.Delete (từ Go 1.22 tự zero các phần tử bị loại).",
      },
    ],
  },
  {
    id: "go-middle-24",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["map", "nil-map", "concurrency"],
    question: "Những điều cần biết khi dùng map trong Go là gì?",
    answer: "Ghi vào nil map gây panic. Thứ tự duyệt map được ngẫu nhiên hóa có chủ ý. Map không an toàn khi đọc ghi đồng thời (runtime có thể dừng hẳn chương trình với lỗi fatal). Và không lấy được địa chỉ của phần tử map.",
    explanation: [
      "var m map[string]int khai báo nil map: đọc thì trả về zero value, nhưng m[\"a\"] = 1 thì panic. Luôn khởi tạo bằng make(map[string]int) hoặc literal. Phân biệt 'không có key' với 'có key nhưng giá trị bằng 0' bằng v, ok := m[k].",
      "Đọc ghi map từ nhiều goroutine đồng thời gây lỗi 'concurrent map writes'. Đây là fatal error, không recover được, cả process sập. Bảo vệ bằng sync.RWMutex, hoặc dùng sync.Map cho các trường hợp đặc thù.",
      "Code hay test phụ thuộc vào thứ tự duyệt map sẽ chập chờn. Cần thứ tự thì lấy danh sách key, sort, rồi duyệt (Go 1.21+ có maps.Keys và slices.Sorted). Map chứa struct thì không sửa trực tiếp field được (m[k].X = 1 lỗi biên dịch), phải lấy ra, sửa, rồi gán lại, hoặc lưu con trỏ.",
    ],
    followUps: [
      {
        question: "Duyệt map rồi xóa phần tử trong lúc duyệt có an toàn không?",
        answer: "Có, đặc tả Go cho phép delete trong lúc range: phần tử đã xóa chưa được duyệt tới sẽ không xuất hiện. Thêm phần tử mới trong lúc duyệt thì có thể xuất hiện hay không, không xác định.",
      },
      {
        question: "Map có tự thu nhỏ bộ nhớ khi xóa hết phần tử không?",
        answer: "Không. Map giữ nguyên số bucket đã cấp phát dù đã xóa gần hết phần tử. Map từng chứa hàng triệu phần tử rồi xóa đi vẫn chiếm bộ nhớ. Tạo map mới và sao chép phần còn lại nếu cần giải phóng.",
      },
      {
        question: "Có thể dùng kiểu nào làm key của map?",
        answer: "Bất kỳ kiểu so sánh được bằng ==: số, chuỗi, con trỏ, channel, interface, struct và array gồm các kiểu so sánh được. Slice, map và function không làm key được. Interface làm key có thể panic lúc runtime nếu giá trị động bên trong là slice.",
      },
    ],
  },
  {
    id: "go-middle-25",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["methods", "pointer-receiver", "value-receiver"],
    question: "Khi nào dùng pointer receiver, khi nào dùng value receiver cho method?",
    answer: "Dùng pointer receiver khi method cần sửa receiver, khi struct lớn (tránh sao chép), hoặc khi struct chứa thứ không được sao chép (sync.Mutex). Value receiver hợp với kiểu nhỏ và bất biến. Một kiểu nên nhất quán, dùng một loại receiver cho mọi method.",
    explanation: [
      "Value receiver nhận một bản sao. Sửa field bên trong method không ảnh hưởng tới biến gốc, đây là bug kinh điển của người mới: method SetName chạy nhưng tên không đổi.",
      "Ảnh hưởng tới interface: nếu method được khai báo với pointer receiver thì chỉ *T implement interface đó, còn T thì không. var s Stringer = T{} sẽ lỗi biên dịch, phải viết &T{}.",
      "Struct chứa sync.Mutex mà bị sao chép (do value receiver hoặc truyền theo giá trị) thì mỗi bản sao có lock riêng, nên lock không bảo vệ được gì. go vet có check copylocks để phát hiện lỗi này.",
    ],
    followUps: [
      {
        question: "Method set của T và *T khác nhau thế nào?",
        answer: "Method set của *T gồm cả method có receiver T lẫn *T, còn method set của T chỉ gồm method receiver T. Vì vậy nếu interface cần một method receiver con trỏ thì chỉ *T implement interface đó.",
      },
      {
        question: "Gọi method pointer receiver trên một biến giá trị có được không?",
        answer: "Được nếu biến có địa chỉ (addressable): Go tự lấy &v. Nhưng không được với giá trị không có địa chỉ như phần tử map hay giá trị trả về của hàm, khi đó compiler báo lỗi.",
      },
      {
        question: "go vet copylocks phát hiện lỗi gì?",
        answer: "Phát hiện việc sao chép giá trị chứa sync.Mutex, sync.WaitGroup hay các kiểu có noCopy: truyền theo giá trị, value receiver, range lấy giá trị. Bản sao có lock riêng nên không bảo vệ gì cả.",
      },
    ],
  },
  {
    id: "go-middle-08",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["interface", "nil"],
    question: "Vì sao một giá trị interface có thể khác nil dù giá trị bên trong là con trỏ nil?",
    answer: "Interface gồm hai phần: kiểu động và giá trị. Interface chỉ bằng nil khi cả hai đều nil. Gán một *MyError nil vào biến error tạo ra interface có kiểu *MyError và giá trị nil, nên err != nil là true.",
    explanation: [
      "Lỗi kinh điển: func f() error { var e *MyError; if ok { return e }; ... }. Caller kiểm tra if err != nil thì luôn true, dù không có lỗi nào. Đây là một trong những bẫy khó hiểu nhất của Go.",
      "Quy tắc: hàm trả về interface (đặc biệt là error) thì trả về nil tường minh (return nil) khi không có lỗi, không trả về biến con trỏ có kiểu cụ thể. Kiểu trả về khai báo là error chứ không phải *MyError.",
      "Khi debug, dùng fmt.Printf(\"%T %v\", err, err) để thấy kiểu động. Các linter như nilness và staticcheck phát hiện được nhiều trường hợp của mẫu này.",
    ],
    example: String.raw`func find() error {
	var err *NotFoundError // nil pointer
	return err             // interface != nil!
}

func findFixed() error {
	return nil
}`,
    followUps: [
      {
        question: "errors.As với interface chứa con trỏ nil có hoạt động không?",
        answer: "errors.As kiểm tra kiểu động, nên interface chứa (*MyError)(nil) vẫn khớp kiểu *MyError và gán nil cho biến đích. Đây là thêm một lý do để không bao giờ trả về con trỏ lỗi nil dưới dạng error.",
      },
      {
        question: "Kiểm tra interface có chứa con trỏ nil bên trong thế nào?",
        answer: "Dùng type assertion sang kiểu cụ thể rồi so với nil, hoặc reflect.ValueOf(x).IsNil() cho trường hợp tổng quát. Nhưng tốt hơn là thiết kế để không bao giờ tạo ra trạng thái đó.",
      },
      {
        question: "Interface rỗng any có chi phí gì?",
        answer: "Gán giá trị không phải con trỏ vào interface thường cấp phát trên heap (trừ giá trị nhỏ được tối ưu), và gọi qua interface ngăn compiler inline. Trên hot path, dùng kiểu cụ thể hay generics thay vì any.",
      },
    ],
  },
  {
    id: "go-middle-17",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["error-handling", "wrapping"],
    question: "Xử lý lỗi trong Go: vì sao không so sánh lỗi bằng chuỗi, khi nào dùng sentinel error và custom error type với errors.Is và errors.As, và khi nào bọc lỗi bằng %w hay %v?",
    answer: "%w bọc lỗi gốc để caller dùng errors.Is hoặc errors.As kiểm tra được. Nó biến lỗi gốc thành một phần API của bạn. %v chỉ chèn thông điệp, cắt đứt chuỗi lỗi. Dùng %v khi muốn che chi tiết triển khai.",
    explanation: [
      "Thông điệp lỗi dành cho con người, có thể thay đổi hay được bọc thêm ngữ cảnh, nên err.Error() == \"not found\" sẽ hỏng ngay khi ai đó sửa thông điệp. Sentinel error (var ErrNotFound = errors.New(\"not found\")) được kiểm tra bằng errors.Is, và vẫn tìm thấy kể cả khi đã bọc qua nhiều tầng. Custom error type mang thêm dữ liệu (type ValidationError struct{ Field string }) được lấy ra bằng errors.As.",
      "Bọc kèm ngữ cảnh ở mỗi tầng giúp lỗi tự kể câu chuyện, ví dụ 'load user 42: query users: connection refused', không cần stack trace. %w giữ lỗi gốc trong chuỗi để caller dùng errors.Is hay errors.As, đồng thời biến lỗi gốc thành một phần API của bạn. %v chỉ chèn thông điệp, cắt đứt chuỗi lỗi, dùng khi muốn che chi tiết triển khai.",
      "Nếu repository bọc sql.ErrNoRows bằng %w, tầng trên sẽ bắt đầu kiểm tra errors.Is(err, sql.ErrNoRows), và sau này không đổi DB được mà không phá caller. Tốt hơn là chuyển thành lỗi domain ở ranh giới: if errors.Is(err, sql.ErrNoRows) { return ErrUserNotFound }.",
      "Từ Go 1.20, fmt.Errorf hỗ trợ nhiều %w và errors.Join gộp được nhiều lỗi, hữu ích khi validate nhiều field hay dọn dẹp nhiều resource.",
    ],
    example: String.raw`func (r *Repo) User(ctx context.Context, id int64) (*User, error) {
	u, err := r.query(ctx, id)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrUserNotFound // lỗi domain
	}
	if err != nil {
		return nil, fmt.Errorf("load user %d: %w", id, err)
	}
	return u, nil
}`,
    followUps: [
      {
        question: "Có nên export mọi sentinel error không?",
        answer: "Không. Lỗi đã export là một phần API công khai mà bạn phải duy trì. Chỉ export những lỗi caller thực sự cần phân biệt để xử lý khác nhau. Còn lại bọc kèm ngữ cảnh rồi trả lên.",
      },
      {
        question: "Thêm stack trace vào lỗi trong Go thế nào?",
        answer: "Thư viện chuẩn không gắn stack trace. Có thể dùng thư viện (như cockroachdb/errors), hay ghi stack ở nơi lỗi được log cuối cùng. Thực tế, ngữ cảnh được bọc ở mỗi tầng thường đủ và dễ đọc hơn stack trace dài.",
      },
      {
        question: "Implement method Is hay As trên custom error type dùng khi nào?",
        answer: "Khi muốn errors.Is khớp theo ngữ nghĩa thay vì theo danh tính, ví dụ mọi *HTTPError có Code 404 đều được coi là ErrNotFound. Method Is(target error) bool cho phép định nghĩa quy tắc so khớp đó.",
      },
    ],
  },
  {
    id: "go-middle-06",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["defer", "resources"],
    question: "defer có lợi gì, và vì sao defer Close() bên trong vòng lặp là rủi ro?",
    answer: "defer đảm bảo việc dọn dẹp luôn chạy khi hàm kết thúc, kể cả khi return sớm hay panic. Nhưng defer chạy khi hàm kết thúc chứ không phải khi kết thúc một vòng lặp. Mở 10.000 file trong vòng lặp với defer Close() sẽ giữ cả 10.000 file mở tới cuối hàm.",
    explanation: [
      "Hệ quả: lỗi 'too many open files', connection pool cạn, bộ nhớ tăng. Cách sửa: tách thân vòng lặp ra một hàm riêng (hoặc closure gọi ngay) để defer chạy sau mỗi lần lặp.",
      "Các chi tiết khác: tham số của hàm được defer được tính ngay tại lúc defer, không phải lúc chạy. Các defer chạy theo thứ tự LIFO. defer có thể sửa named return value, đó là cách hay dùng để bọc lỗi hoặc ghi nhận lỗi khi Close().",
      "Close() của file mở để ghi có thể trả lỗi (dữ liệu chưa flush xuống đĩa). defer f.Close() bỏ qua lỗi đó. Với file ghi, hãy kiểm tra lỗi Close bằng named return, hoặc gọi Close tường minh trước khi return.",
    ],
    example: String.raw`for _, path := range paths {
	if err := processFile(path); err != nil { // defer nằm trong processFile
		return err
	}
}

func processFile(path string) error {
	f, err := os.Open(path)
	if err != nil {
		return err
	}
	defer f.Close()
	// ...
	return nil
}`,
    followUps: [
      {
        question: "Tham số của hàm được defer được tính lúc nào?",
        answer: "Ngay lúc câu lệnh defer chạy, không phải lúc hàm được gọi khi kết thúc. defer fmt.Println(i) in giá trị i tại thời điểm defer. Muốn dùng giá trị cuối cùng thì defer một closure.",
      },
      {
        question: "defer có thể sửa giá trị trả về không?",
        answer: "Có, nếu dùng named return value: closure được defer có thể đọc và gán lại biến trả về. Đây là cách hay dùng để bọc lỗi hay ghi nhận lỗi của Close() vào lỗi trả về.",
      },
      {
        question: "Chi phí của defer có đáng lo không?",
        answer: "Từ Go 1.14, open-coded defer gần như không tốn chi phí trong trường hợp thông thường. Chỉ defer trong vòng lặp hay số lượng lớn mới tốn hơn. Ưu tiên tính đúng và dễ đọc.",
      },
    ],
  },
  {
    id: "go-middle-26",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["panic", "recover", "error-handling"],
    question: "Khi nào nên dùng panic, và recover nên đặt ở đâu?",
    answer: "panic dành cho lỗi lập trình hoặc trạng thái không thể tiếp tục (bất biến bị vi phạm, cấu hình bắt buộc thiếu lúc khởi động), không dùng cho lỗi nghiệp vụ hay lỗi I/O có thể dự đoán. recover chỉ nên đặt ở ranh giới như middleware HTTP hay worker loop, để một request lỗi không làm sập cả process.",
    explanation: [
      "Lỗi có thể dự đoán (file không tồn tại, input sai, DB timeout) phải trả về error để caller quyết định cách xử lý. Dùng panic cho những lỗi này biến luồng điều khiển thành 'exception ẩn', trái với triết lý của Go.",
      "recover chỉ có tác dụng khi được gọi trực tiếp trong hàm defer của cùng goroutine. Panic trong một goroutine con không được recover ở goroutine cha, và sẽ làm sập toàn bộ chương trình. Vì vậy mọi goroutine chạy nền cần recover riêng của nó.",
      "net/http đã tự recover panic trong handler (log lại rồi đóng kết nối), nhưng không trả response tử tế. Middleware recover nên log kèm stack trace (debug.Stack()) và trả 500. Không nên recover rồi tiếp tục như không có gì, vì trạng thái lúc đó có thể đã hỏng.",
    ],
    followUps: [
      {
        question: "Panic trong goroutine con có được recover ở goroutine cha không?",
        answer: "Không. recover chỉ bắt panic của chính goroutine đó, trong hàm defer được gọi trực tiếp. Panic không được recover trong một goroutine sẽ làm sập cả chương trình, nên goroutine chạy nền cần recover riêng.",
      },
      {
        question: "Khi nào dùng panic là hợp lý?",
        answer: "Lỗi lập trình hay bất biến bị vi phạm (không thể xảy ra nếu code đúng), cấu hình bắt buộc thiếu lúc khởi động (MustCompile, template.Must), hay trong code nội bộ của một package rồi recover và chuyển thành error ở ranh giới API.",
      },
      {
        question: "Middleware recover cho HTTP nên làm gì sau khi bắt panic?",
        answer: "Log kèm stack trace (debug.Stack()) và request id, trả 500, tăng metric. Không cố tiếp tục xử lý như bình thường vì trạng thái có thể đã hỏng. Với panic http.ErrAbortHandler thì nên để nó đi tiếp.",
      },
    ],
  },
  {
    id: "go-middle-27",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["loop-variable", "closure", "go1.22"],
    question: "Biến vòng lặp trong closure hoặc goroutine đã thay đổi thế nào từ Go 1.22?",
    answer: "Trước Go 1.22, biến của for được dùng chung cho mọi lần lặp, nên goroutine hay closure bắt biến đó thường đều thấy giá trị cuối cùng. Từ Go 1.22 (khi go.mod khai báo go ≥ 1.22), mỗi lần lặp có biến riêng, và lỗi này biến mất.",
    explanation: [
      "Code cũ: for _, v := range items { go func() { use(v) }() } có thể xử lý item cuối nhiều lần và bỏ sót các item khác. Cách chữa kinh điển là v := v trước khi tạo closure, hoặc truyền v vào làm tham số.",
      "Hành vi mới phụ thuộc phiên bản go trong go.mod của module, không phụ thuộc phiên bản compiler. Một module cũ khai báo go 1.20 vẫn giữ ngữ nghĩa cũ, kể cả khi build bằng Go 1.23.",
      "Khi nâng phiên bản go trong go.mod, có thể có code vô tình dựa vào ngữ nghĩa cũ, dù hiếm. Chạy test và go vet (analyzer loopclosure) trước khi nâng.",
    ],
    followUps: [
      {
        question: "go.mod và go.sum dùng để làm gì?",
        answer: "go.mod khai báo đường dẫn module, phiên bản Go, và các dependency với phiên bản tối thiểu. go.sum chứa hash của từng module để xác minh nội dung tải về không bị thay đổi. Cả hai phải được commit. Go dùng Minimal Version Selection nên build có tính tái lập mà không cần lock file riêng.",
      },
      {
        question: "Directive toolchain trong go.mod có tác dụng gì?",
        answer: "Từ Go 1.21, go.mod có thể yêu cầu một phiên bản toolchain tối thiểu, và lệnh go sẽ tự tải đúng toolchain đó nếu bản đang cài cũ hơn. Giúp cả team và CI dùng cùng phiên bản compiler.",
      },
      {
        question: "GOPRIVATE dùng khi nào?",
        answer: "Khi dùng module private (repo nội bộ): Go không tải qua proxy công khai và không kiểm tra checksum với sum.golang.org cho các module khớp mẫu, tránh rò tên module nội bộ ra ngoài và lỗi xác minh.",
      },
    ],
  },
  {
    id: "go-middle-36",
    level: "middle",
    section: "Ngôn ngữ",
    topics: ["generics", "type-parameters", "constraints"],
    question: "Generics trong Go (từ 1.18) dùng khi nào và không nên dùng khi nào? So sánh type parameter với interface, và giải thích constraint như comparable, ~int, cmp.Ordered.",
    answer: "Dùng generics cho code thao tác trên nhiều kiểu với cùng một thuật toán mà không cần biết hành vi của kiểu: cấu trúc dữ liệu (cache, set, hàng đợi), hàm tiện ích trên slice và map (slices, maps của thư viện chuẩn), và hàm cần trả về đúng kiểu đầu vào. Dùng interface khi cần đa hình theo hành vi (gọi method của kiểu). Constraint giới hạn kiểu được phép: comparable cho kiểu dùng được ==, ~int cho mọi kiểu có kiểu nền là int, cmp.Ordered cho kiểu so sánh được bằng < >.",
    explanation: [
      "Quy tắc thực tế: nếu đang viết cùng một hàm cho []int, []string, []User chỉ khác kiểu thì dùng generics. Nếu hàm gọi method trên tham số (Write, String), interface thường đơn giản hơn. Đừng chuyển code dùng interface sang generics chỉ vì có thể.",
      "Dấu ~ trong constraint: ~string khớp cả string lẫn type Email string. Không có ~ thì chỉ khớp đúng string. Constraint có thể kết hợp method và tập kiểu, nhưng interface chứa tập kiểu chỉ dùng được làm constraint, không làm kiểu biến thông thường.",
      "Hiệu năng: Go triển khai generics bằng GC shape stenciling kèm dictionary. Các kiểu con trỏ dùng chung một bản code, nên gọi method qua type parameter có thể không được inline và chậm hơn kiểu cụ thể một chút. Với hot path, benchmark trước khi khẳng định generics nhanh hơn interface.",
    ],
    example: String.raw`type Cache[K comparable, V any] struct {
	mu    sync.RWMutex
	items map[K]V
}

func (c *Cache[K, V]) Get(k K) (V, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	v, ok := c.items[k]
	return v, ok
}

func Max[T cmp.Ordered](xs ...T) T {
	m := xs[0]
	for _, x := range xs[1:] {
		if x > m {
			m = x
		}
	}
	return m
}`,
    followUps: [
      {
        question: "Method của struct generic có thể có type parameter riêng không?",
        answer: "Không. Method chỉ dùng được type parameter của kiểu, không khai báo thêm type parameter mới. Cần thêm tham số kiểu thì viết thành hàm thường nhận kiểu đó làm tham số.",
      },
      {
        question: "Package slices và maps của thư viện chuẩn cung cấp gì?",
        answer: "slices: Sort, SortFunc, BinarySearch, Contains, Index, Insert, Delete, Compact, Clone, Max, Min. maps: Keys, Values (trả iterator từ Go 1.23), Clone, Copy, DeleteFunc. Nên dùng thay vì tự viết lại.",
      },
      {
        question: "Iterator (range over func) trong Go 1.23 liên quan gì tới generics?",
        answer: "iter.Seq[V] và iter.Seq2[K, V] là kiểu hàm generic cho phép range trên một hàm. Các cấu trúc dữ liệu tự viết có thể cung cấp iterator dùng được với for range, và kết hợp với slices.Collect, maps.Keys.",
      },
    ],
  },
  {
    id: "go-senior-13",
    level: "senior",
    section: "Ngôn ngữ",
    topics: ["interface", "architecture", "dependency-injection"],
    question: "Interface trong Go nên được khai báo ở đâu: phía provider hay phía consumer?",
    answer: "Thường ở phía consumer. Package dùng dependency tự khai báo một interface nhỏ chứa đúng những method nó cần. Provider trả về struct cụ thể. Nguyên tắc: 'accept interfaces, return structs'.",
    explanation: [
      "Go dùng implicit interface: kiểu nào có đủ method thì tự động implement interface, không cần khai báo implements. Vì vậy consumer định nghĩa được interface mà không phải sửa package provider. Đây là khác biệt quan trọng so với Java.",
      "Interface nhỏ (1–3 method) dễ fake khi test và giảm coupling. Ví dụ service gửi thông báo chỉ cần type Sender interface { Send(ctx, msg) error } chứ không cần toàn bộ client của nhà cung cấp email với 30 method.",
      "Tránh tạo interface 'phòng khi cần' cho mọi struct (kiểu UserServiceInterface với một implement duy nhất). Nó chỉ thêm tầng gián tiếp. Chỉ tạo interface khi có hai implement trở lên, hoặc cần thay thế khi test ở ranh giới I/O.",
    ],
    followUps: [
      {
        question: "'Accept interfaces, return structs' có ngoại lệ không?",
        answer: "Có: trả về interface hợp lý khi muốn che giấu kiểu triển khai và có nhiều triển khai được chọn lúc runtime (hash.Hash, io.Reader từ các hàm mở file khác nhau), hay trả error vốn là interface.",
      },
      {
        question: "Interface lớn có vấn đề gì khi viết test?",
        answer: "Fake phải implement mọi method dù test chỉ dùng một hai cái, dẫn tới phụ thuộc vào thư viện sinh mock. Interface nhỏ do consumer định nghĩa thì fake chỉ vài dòng viết tay.",
      },
      {
        question: "Kiểm tra một kiểu có implement interface lúc biên dịch thế nào?",
        answer: "Thêm dòng var _ Sender = (*SMTPSender)(nil). Nếu kiểu không còn implement interface (đổi chữ ký method), compiler báo lỗi ngay tại đây thay vì ở chỗ sử dụng xa hơn.",
      },
    ],
  },
  {
    id: "go-senior-27",
    level: "senior",
    section: "Ngôn ngữ",
    topics: ["package-design", "project-layout", "internal", "import-cycles"],
    question: "Tổ chức package trong một service Go lớn thế nào: đặt tên package, dùng thư mục internal, tránh import vòng, và vì sao cấu trúc theo tầng kỹ thuật (controllers, services, models) thường không hợp với Go?",
    answer: "Package nên được tổ chức theo chức năng hay domain (order, payment, user), mỗi package có trách nhiệm rõ ràng và API nhỏ, tên ngắn là danh từ số ít, không lặp tên package trong tên kiểu (order.Service thay vì order.OrderService). Thư mục internal chặn package bên ngoài module import vào. Go cấm import vòng, nên cấu trúc theo tầng kỹ thuật dễ dẫn tới vòng lặp và package khổng lồ. Phá vòng bằng interface ở phía consumer, tách kiểu dùng chung ra package riêng, hay gộp hai package thực ra là một.",
    explanation: [
      "Cấu trúc kiểu models, services, controllers gom code theo loại kỹ thuật nên một tính năng trải khắp mọi thư mục, mọi thứ phụ thuộc vào package models khổng lồ, và các package phụ thuộc chéo nhau gây import vòng. Cấu trúc theo domain giữ code thay đổi cùng nhau ở cùng một chỗ.",
      "Bố cục phổ biến: cmd/<tên-binary>/main.go chỉ để nối các thành phần, internal/ chứa toàn bộ code của ứng dụng (order, payment, platform/postgres, platform/httpserver). Không cần thư mục pkg/ trừ khi thực sự muốn cho module khác import. Không có cấu trúc 'chuẩn chính thức', và nên bắt đầu đơn giản rồi tách dần khi cần.",
      "Tránh package có tên chung chung như util, common, helpers. Chúng trở thành nơi chứa mọi thứ và bị mọi package import. Đặt hàm tiện ích vào package theo đúng chức năng của nó (money.Format, timeutil chỉ khi thực sự là về thời gian).",
    ],
    example: String.raw`shop/
├── cmd/
│   └── api/main.go          // nối dependency, khởi động server
├── internal/
│   ├── order/               // domain: Order, Service, Repository interface
│   ├── payment/
│   ├── platform/
│   │   ├── postgres/        // triển khai repository
│   │   └── httpserver/
│   └── config/
└── go.mod`,
    followUps: [
      {
        question: "Hai package cần gọi lẫn nhau (order cần payment, payment cần order) thì phá vòng thế nào?",
        answer: "Một bên định nghĩa interface nhỏ cho thứ nó cần và nhận triển khai qua tham số (dependency inversion), hay tách phần dùng chung ra package thứ ba, hay dùng event để một chiều không gọi trực tiếp. Nếu hai package luôn thay đổi cùng nhau, có thể chúng nên là một.",
      },
      {
        question: "Vì sao tên order.OrderService bị coi là lặp?",
        answer: "Người dùng luôn gọi kèm tên package (order.OrderService), nên lặp chữ Order. order.Service đọc tự nhiên hơn. Đây là quy ước được Effective Go và các linter (revive, stutter) khuyến nghị.",
      },
      {
        question: "Khi nào nên tách thành nhiều Go module trong một repo?",
        answer: "Khi các phần có chu kỳ phát hành và phiên bản riêng, hay khi muốn tách dependency nặng ra khỏi module chính. Nhiều module trong một repo làm tăng độ phức tạp (go.work, replace), nên phần lớn service chỉ cần một module.",
      },
    ],
  },

  // ---------- 2. Concurrency ----------
  {
    id: "go-middle-28",
    level: "middle",
    section: "Concurrency",
    topics: ["goroutine", "scheduler", "gmp"],
    question: "Goroutine khác OS thread như thế nào?",
    answer: "Goroutine được Go runtime quản lý: stack khởi đầu chỉ vài KB và tự tăng khi cần, tạo và chuyển đổi rất rẻ. Scheduler M:N phân phối hàng trăm nghìn goroutine lên một số ít OS thread (mặc định GOMAXPROCS bằng số core).",
    explanation: [
      "Mô hình GMP: G là goroutine, M là OS thread, P là processor logic giữ hàng đợi goroutine. Khi một goroutine chặn ở I/O mạng, runtime dùng netpoller (epoll, kqueue) để cất nó đi và chạy goroutine khác, nên không tốn thread cho mỗi kết nối.",
      "System call chặn (đọc file, cgo) thì giữ M. Runtime tạo thêm M để P tiếp tục chạy goroutine khác. Quá nhiều cgo hoặc file I/O chặn đồng thời có thể làm số thread tăng vọt.",
      "Goroutine rẻ nhưng không miễn phí: mỗi cái giữ stack và mọi thứ nó tham chiếu. Goroutine không bao giờ kết thúc là rò rỉ bộ nhớ. Từ Go 1.25, GOMAXPROCS tự tính theo CPU limit của container. Với bản cũ hơn có thể dùng thư viện automaxprocs.",
    ],
    followUps: [
      {
        question: "GOMAXPROCS là gì và vì sao quan trọng trong container?",
        answer: "Số thread OS có thể đồng thời chạy code Go. Trước Go 1.25, mặc định bằng số CPU của máy chứ không phải CPU limit của container, nên chương trình tạo nhiều thread hơn quota và bị CFS throttle. Go 1.25 tự tính theo cgroup, bản cũ dùng automaxprocs.",
      },
      {
        question: "Goroutine có bị preempt khi chạy vòng lặp CPU dài không?",
        answer: "Từ Go 1.14 có asynchronous preemption bằng tín hiệu, nên vòng lặp chặt không gọi hàm vẫn bị ngắt để goroutine khác chạy. Trước đó, vòng lặp như vậy có thể chiếm P mãi và làm GC hay goroutine khác bị treo.",
      },
      {
        question: "Một goroutine tốn bao nhiêu bộ nhớ?",
        answer: "Stack khởi đầu khoảng 2KB (tăng giảm động), cộng cấu trúc quản lý của runtime. Một triệu goroutine nhàn rỗi tốn vài GB. Vấn đề thường không phải bản thân goroutine mà là dữ liệu chúng giữ và tài nguyên phía sau.",
      },
    ],
  },
  {
    id: "go-middle-03",
    level: "middle",
    section: "Concurrency",
    topics: ["channel", "mutex", "concurrency"],
    question: "Khi nào channel phù hợp hơn mutex, và ngược lại?",
    answer: "Channel hợp khi truyền dữ liệu hoặc quyền sở hữu giữa các goroutine, điều phối pipeline, hay phát tín hiệu (done, cancel). Mutex hợp khi bảo vệ một trạng thái dùng chung đơn giản như cache, counter hay map.",
    explanation: [
      "Câu nổi tiếng 'Don't communicate by sharing memory; share memory by communicating' không có nghĩa là luôn dùng channel. Dùng channel để bảo vệ một map, với một goroutine giữ map và nhận request qua channel, thường phức tạp và chậm hơn so với một sync.Mutex.",
      "Channel tỏa sáng khi có luồng dữ liệu: producer → workers → aggregator, giới hạn đồng thời bằng channel có buffer làm semaphore, hay chờ nhiều sự kiện cùng lúc bằng select (kết quả, timeout, hủy).",
      "Mutex: giữ critical section ngắn, không gọi I/O khi đang giữ lock, dùng RWMutex khi đọc nhiều hơn ghi rất nhiều. Atomic (sync/atomic) cho counter hay flag đơn lẻ. Chọn công cụ làm code dễ hiểu nhất, rồi đo nếu hiệu năng là vấn đề.",
    ],
    followUps: [
      {
        question: "sync.RWMutex có luôn nhanh hơn Mutex khi đọc nhiều không?",
        answer: "Không nhất thiết. RWMutex có chi phí quản lý lớn hơn, và với vùng găng rất ngắn hay nhiều core, việc cập nhật bộ đếm reader có thể gây tranh chấp cache. Benchmark với mẫu truy cập thật trước khi chọn.",
      },
      {
        question: "Có nên dùng channel để bảo vệ một map dùng chung không?",
        answer: "Được nhưng thường phức tạp hơn cần thiết: một goroutine sở hữu map và nhận yêu cầu qua channel. Hợp khi trạng thái phức tạp cần xử lý tuần tự (actor). Với map đơn giản, sync.Mutex rõ ràng và nhanh hơn.",
      },
      {
        question: "sync/atomic dùng cho trường hợp nào?",
        answer: "Counter, cờ, hay hoán đổi con trỏ tới cấu hình bất biến (atomic.Pointer[T]). Không dùng để bảo vệ nhiều biến cần cập nhật cùng lúc, vì mỗi thao tác atomic chỉ nguyên tử với một biến.",
      },
    ],
  },
  {
    id: "go-middle-21",
    level: "middle",
    section: "Concurrency",
    topics: ["channel", "ownership", "close"],
    question: "Ngữ nghĩa của channel trong Go: unbuffered và buffered khác nhau thế nào, ai nên đóng channel, và điều gì xảy ra khi gửi, nhận hay đóng trên channel nil hoặc đã đóng?",
    answer: "Bên gửi (thường là bên tạo hoặc sở hữu channel) đóng channel, và chỉ khi chắc chắn không còn ai gửi nữa. Gửi vào channel đã đóng gây panic. Đọc từ channel đã đóng trả về zero value ngay lập tức, với ok = false.",
    explanation: [
      "close là tín hiệu 'không còn dữ liệu nữa' gửi tới các bên nhận. for v := range ch kết thúc khi channel đóng. Bên nhận không bao giờ nên đóng channel, vì nó không biết bên gửi còn định gửi hay không.",
      "Khi có nhiều bên gửi, không bên nào biết mình là cuối cùng. Hãy dùng sync.WaitGroup: các bên gửi Done() khi xong, một goroutine riêng chờ Wait() rồi close(ch). Đóng channel hai lần cũng gây panic.",
      "Không bắt buộc phải đóng mọi channel. GC thu hồi channel khi không còn tham chiếu. Chỉ đóng khi bên nhận cần biết dữ liệu đã hết (range, hoặc phát tín hiệu dừng cho nhiều goroutine cùng lúc).",
      "Channel không buffer đồng bộ hoàn toàn: gửi chặn cho tới khi có bên nhận, nên hai goroutine 'bắt tay' tại đó, đảm bảo khi gửi xong thì bên nhận đã nhận. Channel có buffer cho phép gửi tối đa N phần tử mà không cần bên nhận sẵn sàng, dùng để hấp thụ dao động ngắn hạn, không phải để chữa việc consumer chậm hơn producer một cách bền vững. Buffer 1 thường dùng để goroutine gửi kết quả không bị kẹt khi bên nhận đã bỏ đi.",
    ],
    example: String.raw`out := make(chan Result)
var wg sync.WaitGroup
for _, job := range jobs {
	wg.Add(1)
	go func() {
		defer wg.Done()
		out <- process(job)
	}()
}
go func() { wg.Wait(); close(out) }()
for r := range out { /* ... */ }`,
    followUps: [
      {
        question: "Gửi, nhận và đóng trên channel nil thì sao?",
        answer: "Gửi và nhận trên channel nil chặn mãi mãi, đóng channel nil thì panic. Hành vi chặn mãi lại hữu ích trong select: gán channel về nil để tắt một case sau khi nguồn đó đã hết dữ liệu.",
      },
      {
        question: "Dùng channel có buffer làm semaphore thế nào?",
        answer: "sem := make(chan struct{}, 10). Lấy slot bằng sem <- struct{}{}, trả bằng <-sem. Tối đa 10 tác vụ chạy đồng thời. Thư viện golang.org/x/sync/semaphore có thêm trọng số và hỗ trợ context.",
      },
      {
        question: "Có cách nào kiểm tra channel đã đóng mà không nhận dữ liệu không?",
        answer: "Không có cách an toàn. Mẫu v, ok := <-ch sẽ lấy đi một phần tử nếu còn. Thiết kế giao tiếp sao cho không cần hỏi trạng thái: dùng range, select với ctx.Done(), hay một channel done riêng.",
      },
    ],
  },
  {
    id: "go-middle-30",
    level: "middle",
    section: "Concurrency",
    topics: ["select", "timeout", "non-blocking"],
    question: "Dùng select để đặt timeout, hủy, hoặc gửi không chặn như thế nào?",
    answer: "select chờ trên nhiều thao tác channel và thực hiện cái nào sẵn sàng trước (chọn ngẫu nhiên nếu nhiều cái cùng sẵn sàng). Thêm case <-ctx.Done() để hủy, case <-time.After(d) để đặt timeout, và nhánh default để thao tác không chặn.",
    explanation: [
      "Mỗi thao tác chặn trong goroutine chạy lâu nên có lối thoát qua ctx.Done(). Nếu không, khi caller hủy hoặc timeout, goroutine vẫn kẹt mãi ở dòng gửi hay nhận, gây goroutine leak.",
      "time.After trong vòng lặp tạo timer mới mỗi vòng. Trước Go 1.23, timer chỉ được thu hồi khi hết hạn, nên dễ tốn bộ nhớ. Trong vòng lặp nóng, dùng time.NewTimer rồi Reset, hoặc tốt hơn là dùng context.WithTimeout cho toàn bộ thao tác.",
      "select với default cho phép thử gửi và bỏ qua nếu đầy, ví dụ gửi metric hoặc event không quan trọng mà không làm chậm luồng chính. Nhưng như vậy là chấp nhận mất dữ liệu. Hãy đếm số lần bị drop để biết hệ thống có bị quá tải hay không.",
    ],
    example: String.raw`select {
case res := <-results:
	return res, nil
case <-ctx.Done():
	return Result{}, ctx.Err()
}

select {
case events <- e:
default:
	droppedEvents.Inc() // buffer đầy, bỏ qua
}`,
    followUps: [
      {
        question: "select chọn case nào khi nhiều case cùng sẵn sàng?",
        answer: "Chọn ngẫu nhiên đồng đều, để không case nào bị bỏ đói. Vì vậy không thể dùng thứ tự case để tạo ưu tiên. Muốn ưu tiên một channel, kiểm tra nó trước bằng một select riêng có default.",
      },
      {
        question: "time.After trong vòng lặp có vấn đề gì?",
        answer: "Mỗi vòng tạo một timer mới. Trước Go 1.23, timer chỉ được thu hồi khi hết hạn, nên vòng lặp nóng tích tụ hàng nghìn timer chưa hết hạn. Dùng time.NewTimer kèm Reset, hay context.WithTimeout cho cả thao tác.",
      },
      {
        question: "select rỗng select {} làm gì?",
        answer: "Chặn goroutine hiện tại mãi mãi. Đôi khi dùng ở cuối main khi mọi việc chạy trong goroutine khác, nhưng tốt hơn là chờ tín hiệu tắt một cách tường minh để có graceful shutdown.",
      },
    ],
  },
  {
    id: "go-middle-04",
    level: "middle",
    section: "Concurrency",
    topics: ["race-condition", "race-detector", "testing"],
    question: "go test -race (race detector) phát hiện gì và có giới hạn nào?",
    answer: "Nó phát hiện data race thực sự xảy ra lúc chạy: hai goroutine truy cập cùng một vùng nhớ, ít nhất một bên ghi, và không có đồng bộ hóa giữa hai lần truy cập. Nó chỉ thấy được những đường code đã thực sự chạy, và làm chương trình chậm hơn cùng tốn nhiều bộ nhớ hơn.",
    explanation: [
      "Race detector cho biết chính xác hai stack trace của hai truy cập xung đột, rất có giá trị. Không có lỗi tương đương ở thời điểm biên dịch, và data race trong Go là hành vi không xác định (có thể làm hỏng map, slice, interface).",
      "Vì chỉ thấy race trên đường code đã chạy, hãy viết test có tính đồng thời thật sự (nhiều goroutine cùng gọi) và chạy -race trong CI cho mọi test. Có thể chạy một instance canary hoặc staging với binary -race để bắt các race chỉ lộ ra dưới tải thật.",
      "Race detector không phát hiện được race condition ở mức logic, kiểu kiểm tra rồi hành động với hai lệnh đều có lock riêng nhưng không nguyên tử khi gộp lại, cũng không phát hiện deadlock. Chi phí: chậm hơn 2–20 lần và tốn bộ nhớ gấp 5–10 lần, nên thường không dùng trên production chính.",
    ],
    followUps: [
      {
        question: "Data race và race condition khác nhau thế nào?",
        answer: "Data race là hai goroutine truy cập cùng vùng nhớ không đồng bộ, ít nhất một bên ghi, là hành vi không xác định và race detector bắt được. Race condition là lỗi logic do thứ tự thực thi (kiểm tra rồi hành động), có thể xảy ra kể cả khi mọi truy cập đều có khóa, và race detector không bắt được.",
      },
      {
        question: "Vì sao data race trên một biến interface hay slice nguy hiểm hơn trên một biến int?",
        answer: "Interface và slice gồm nhiều word. Đọc trong lúc ghi có thể thấy nửa cũ nửa mới (kiểu của giá trị này với dữ liệu của giá trị khác), dẫn tới crash hay hỏng bộ nhớ, không chỉ đọc sai giá trị.",
      },
      {
        question: "Chạy -race trên production có được không?",
        answer: "Chi phí chậm 2 tới 20 lần và bộ nhớ gấp 5 tới 10 lần, nên không dùng cho phần lớn traffic. Có thể chạy một instance canary hay staging với binary -race dưới tải thật để bắt race chỉ lộ ra với mẫu truy cập thật.",
      },
    ],
  },
  {
    id: "go-middle-01",
    level: "middle",
    section: "Concurrency",
    topics: ["goroutine", "leak"],
    question: "Goroutine leak là gì và thường xảy ra trong những tình huống nào?",
    answer: "Goroutine leak là goroutine chặn mãi mãi và không bao giờ kết thúc, giữ stack cùng mọi object nó tham chiếu. Thường gặp: gửi vào channel mà không ai nhận nữa, chờ channel không bao giờ được đóng, hoặc gọi I/O không có timeout hay context.",
    explanation: [
      "Mẫu kinh điển: hàm tạo goroutine gọi API, gửi kết quả vào unbuffered channel, rồi chính hàm đó return sớm vì timeout. Goroutine kia kẹt mãi ở dòng gửi. Mỗi request lỗi rò rỉ một goroutine, và sau vài ngày service hết bộ nhớ.",
      "Cách phòng: mọi goroutine phải có điểm kết thúc rõ ràng. Mọi thao tác gửi hay nhận có thể chặn nên đi kèm ctx.Done() trong select. Dùng channel buffer 1 khi chỉ gửi một kết quả và bên nhận có thể bỏ đi. Mọi lời gọi mạng phải có timeout.",
      "Phát hiện: theo dõi metric số goroutine (runtime.NumGoroutine, go_goroutines) theo thời gian, xem /debug/pprof/goroutine?debug=1 để thấy hàng nghìn goroutine kẹt cùng một dòng code, và dùng go.uber.org/goleak trong test để fail khi test để lại goroutine.",
    ],
    followUps: [
      {
        question: "goleak dùng trong test thế nào?",
        answer: "Gọi goleak.VerifyNone(t) cuối test hay goleak.VerifyTestMain(m) trong TestMain. Test thất bại nếu còn goroutine ngoài danh sách bỏ qua, phát hiện rò rỉ ngay khi viết code thay vì trên production.",
      },
      {
        question: "Đọc goroutine profile để tìm leak thế nào?",
        answer: "Mở /debug/pprof/goroutine?debug=1, các goroutine có cùng stack được gộp kèm số lượng. Hàng nghìn goroutine kẹt cùng một dòng (chan send, select, net read) là ứng viên rò rỉ. So sánh hai lần lấy cách nhau vài phút để thấy cái gì đang tăng.",
      },
      {
        question: "Goroutine chờ đọc từ kết nối mạng không có deadline có phải leak không?",
        answer: "Nếu bên kia không bao giờ gửi hay đóng kết nối, goroutine chờ mãi, nên thực tế là leak. Đặt deadline cho kết nối (SetReadDeadline) hay đóng kết nối khi context bị hủy.",
      },
    ],
  },
  {
    id: "go-middle-13",
    level: "middle",
    section: "Concurrency",
    topics: ["worker-pool", "backpressure"],
    question: "Worker pool giải quyết vấn đề gì trong Go, khi goroutine vốn đã rẻ?",
    answer: "Goroutine rẻ nhưng tài nguyên phía sau thì không: kết nối DB, rate limit của API, CPU, bộ nhớ của từng tác vụ. Worker pool (hoặc semaphore) giới hạn số tác vụ đồng thời ở mức hệ thống chịu được, và tạo backpressure khi tải tăng.",
    explanation: [
      "Tạo một goroutine cho mỗi phần tử trong danh sách 1 triệu URL sẽ mở 1 triệu kết nối cùng lúc, bị rate limit, hết file descriptor, và hết bộ nhớ. Giới hạn ở mức N worker cho thông lượng ổn định và dự đoán được.",
      "Hai cách triển khai: N goroutine cố định đọc từ một channel jobs, hoặc một semaphore (channel có buffer, hay golang.org/x/sync/semaphore) bao quanh mỗi goroutine. errgroup.SetLimit(n) gộp cả giới hạn đồng thời lẫn xử lý lỗi và hủy.",
      "Chọn N dựa vào nút cổ chai: CPU-bound thì khoảng GOMAXPROCS, I/O-bound thì theo giới hạn của downstream (kích thước connection pool, quota API). Đo và điều chỉnh, đừng đoán.",
    ],
    followUps: [
      {
        question: "errgroup.SetLimit khác tự viết worker pool thế nào?",
        answer: "SetLimit giới hạn số goroutine chạy đồng thời, g.Go chặn khi đã đủ giới hạn, kèm sẵn gom lỗi đầu tiên và hủy context. Gọn hơn nhiều so với tự quản lý channel jobs, WaitGroup và channel lỗi.",
      },
      {
        question: "Worker pool cố định có nhược điểm gì so với tạo goroutine theo yêu cầu kèm semaphore?",
        answer: "Pool cố định giữ goroutine sống suốt đời ứng dụng và cần channel jobs có buffer phù hợp. Goroutine theo yêu cầu kèm semaphore đơn giản hơn, không có goroutine nhàn rỗi, và goroutine trong Go đủ rẻ để tạo mỗi tác vụ một cái.",
      },
      {
        question: "Khi một job trong pool lỗi thì nên dừng cả pool hay tiếp tục?",
        answer: "Tùy nghiệp vụ: xử lý batch độc lập (gửi email) thì ghi nhận lỗi và tiếp tục. Tác vụ là các phần của một kết quả chung thì dừng sớm để tiết kiệm tài nguyên (errgroup.WithContext). Quyết định rõ ràng và test cả hai trường hợp.",
      },
    ],
  },
  {
    id: "go-senior-03",
    level: "senior",
    section: "Concurrency",
    topics: ["errgroup", "concurrency", "cancellation"],
    question: "errgroup hữu ích hơn sync.WaitGroup ở điểm nào?",
    answer: "errgroup.WithContext chờ một nhóm goroutine như WaitGroup, đồng thời trả về lỗi đầu tiên, và tự hủy context dùng chung khi có goroutine lỗi, để các goroutine còn lại dừng sớm. SetLimit còn giới hạn được số goroutine chạy đồng thời.",
    explanation: [
      "Với WaitGroup, bạn phải tự thu thập lỗi (mutex cùng slice lỗi), tự hủy các tác vụ khác, và dễ quên Add hay Done. errgroup gói gọn mẫu 'chạy song song, lỗi ở đâu thì dừng tất cả' trong vài dòng.",
      "Điều kiện để hủy có tác dụng: các goroutine phải thực sự tôn trọng ctx, tức truyền ctx vào HTTP, DB, và kiểm tra ctx.Done() trong vòng lặp. Nếu không, errgroup vẫn phải chờ chúng chạy xong.",
      "Lưu ý: Wait() chỉ trả về lỗi đầu tiên. Cần mọi lỗi thì tự gom lại (errors.Join). Goroutine panic vẫn làm sập process vì errgroup không recover. Context từ WithContext bị hủy sau khi Wait() trả về, nên đừng dùng nó cho việc phía sau.",
    ],
    example: String.raw`g, ctx := errgroup.WithContext(ctx)
g.SetLimit(8)
for _, id := range ids {
	g.Go(func() error {
		return fetchAndStore(ctx, id)
	})
}
if err := g.Wait(); err != nil {
	return fmt.Errorf("sync products: %w", err)
}`,
    followUps: [
      {
        question: "Có cách nào gom mọi lỗi thay vì chỉ lỗi đầu tiên với errgroup?",
        answer: "errgroup chỉ trả lỗi đầu tiên. Muốn mọi lỗi, mỗi goroutine ghi lỗi vào slice có mutex (hay vào slice theo chỉ số riêng) rồi errors.Join sau khi Wait, và trả nil cho errgroup nếu không muốn hủy các goroutine khác.",
      },
      {
        question: "Vì sao không nên dùng ctx từ errgroup.WithContext sau khi Wait trả về?",
        answer: "Context đó luôn bị hủy khi Wait kết thúc (kể cả khi không có lỗi), nên mọi thao tác dùng nó sau đó lập tức thất bại với context.Canceled.",
      },
      {
        question: "Goroutine trong errgroup bị panic thì sao?",
        answer: "errgroup không recover, nên panic làm sập cả chương trình. Nếu tác vụ có thể panic (gọi code bên thứ ba), tự recover bên trong hàm và chuyển thành error.",
      },
    ],
  },
  {
    id: "go-senior-23",
    level: "senior",
    section: "Concurrency",
    topics: ["sync-map", "mutex", "performance"],
    question: "sync.Map khác map + sync.RWMutex thế nào? Khi nào nên dùng sync.Map?",
    answer: "sync.Map được tối ưu cho hai trường hợp: key được ghi một lần rồi đọc rất nhiều (cache chỉ tăng), hoặc nhiều goroutine thao tác trên các tập key tách rời nhau. Trong các trường hợp còn lại, map + RWMutex (hoặc Mutex) đơn giản hơn, có kiểu rõ ràng, và thường nhanh bằng hoặc nhanh hơn.",
    explanation: [
      "sync.Map dùng cấu trúc hai tầng (read-only và dirty) để đọc không cần lock trên các key ổn định. Với tải ghi nhiều, đặc biệt là ghi đè hay xóa key liên tục, nó chậm hơn map thường có mutex, và tốn bộ nhớ hơn.",
      "API của sync.Map dùng any (không có generics), nên phải type assert và mất kiểm tra kiểu khi biên dịch. Không có Len(), và Range không cho một snapshot nhất quán.",
      "Khi contention cao trên một map lớn, cách hiệu quả thường là sharding: chia thành N map, mỗi map một mutex, chọn shard bằng hash của key. Hãy benchmark với mẫu truy cập thật trước khi chọn.",
    ],
    followUps: [
      {
        question: "Sharded map là gì?",
        answer: "Chia một map lớn thành N map con, mỗi map có mutex riêng, chọn shard bằng hash của key. Tranh chấp giảm khoảng N lần vì các key khác shard không chặn nhau. Thư viện như concurrent-map làm sẵn.",
      },
      {
        question: "Từ Go 1.24, sync.Map có thay đổi gì?",
        answer: "Go 1.24 triển khai lại sync.Map dựa trên concurrent hash-trie, cải thiện hiệu năng với nhiều mẫu truy cập, kể cả ghi đồng thời trên các key khác nhau. Vẫn nên benchmark với mẫu thật trước khi chọn.",
      },
      {
        question: "Khi nào cấu trúc copy-on-write là lựa chọn tốt?",
        answer: "Dữ liệu đọc cực nhiều và cập nhật hiếm (bảng định tuyến, cấu hình, danh sách feature flag): người đọc lấy con trỏ qua atomic.Pointer không khóa, người ghi tạo bản sao mới đã sửa rồi hoán đổi con trỏ nguyên tử.",
      },
    ],
  },
  {
    id: "go-senior-28",
    level: "senior",
    section: "Concurrency",
    topics: ["pipeline", "fan-out", "fan-in", "cancellation"],
    question: "Thiết kế một pipeline xử lý đồng thời nhiều giai đoạn (đọc, biến đổi, ghi) với fan-out và fan-in trong Go sao cho: giới hạn tài nguyên, dừng sạch khi có lỗi hay bị hủy, không rò rỉ goroutine, và giữ hay không giữ thứ tự kết quả.",
    answer: "Mỗi giai đoạn là một hay nhiều goroutine đọc từ channel vào và ghi ra channel ra. Giai đoạn nào sở hữu channel ra thì đóng nó khi xong. Fan-out bằng nhiều worker đọc cùng một channel vào. Fan-in bằng nhiều worker ghi chung một channel ra, đóng channel đó sau khi mọi worker xong (WaitGroup). Mọi thao tác gửi và nhận đều nằm trong select với ctx.Done(). Dùng errgroup.WithContext để lỗi ở bất kỳ giai đoạn nào hủy toàn bộ pipeline. Giữ thứ tự bằng cách gắn số thứ tự và sắp xếp lại ở cuối, hay dùng mảng kết quả theo chỉ số.",
    explanation: [
      "Rò rỉ goroutine trong pipeline xảy ra khi bên nhận dừng sớm (lỗi, hủy, chỉ cần N kết quả đầu) trong khi bên gửi vẫn chặn ở lệnh gửi. select với ctx.Done() ở mọi lệnh gửi đảm bảo mọi giai đoạn thoát ra khi pipeline bị hủy.",
      "Giới hạn tài nguyên: số worker ở mỗi giai đoạn quyết định mức đồng thời, buffer nhỏ giữa các giai đoạn giúp hấp thụ dao động. Giai đoạn chậm nhất quyết định throughput. Đo thời gian chờ ở từng giai đoạn để biết nên thêm worker ở đâu.",
      "Thứ tự: fan-out làm mất thứ tự tự nhiên. Nếu cần thứ tự, gắn index cho mỗi phần tử và ghi kết quả vào slice đã cấp phát trước theo index (khi biết số lượng), hoặc dùng bộ đệm sắp xếp lại ở giai đoạn cuối với giới hạn kích thước.",
    ],
    example: String.raw`func Process(ctx context.Context, ids []int64) ([]Result, error) {
	g, ctx := errgroup.WithContext(ctx)
	in := make(chan int64)
	out := make(chan Result)

	g.Go(func() error { // nguồn
		defer close(in)
		for _, id := range ids {
			select {
			case in <- id:
			case <-ctx.Done():
				return ctx.Err()
			}
		}
		return nil
	})

	var wg sync.WaitGroup
	for range 8 { // fan-out
		wg.Add(1)
		g.Go(func() error {
			defer wg.Done()
			for id := range in {
				r, err := fetch(ctx, id)
				if err != nil {
					return err
				}
				select {
				case out <- r:
				case <-ctx.Done():
					return ctx.Err()
				}
			}
			return nil
		})
	}
	go func() { wg.Wait(); close(out) }() // fan-in

	var results []Result
	for r := range out {
		results = append(results, r)
	}
	return results, g.Wait()
}`,
    followUps: [
      {
        question: "Vì sao worker trong ví dụ vẫn thoát được khi bị hủy dù dùng for range in?",
        answer: "Khi context bị hủy, goroutine nguồn thoát và đóng in, nên range in kết thúc. Nếu worker đang chờ gửi vào out thì select với ctx.Done() giải phóng nó. Mọi đường chặn đều có lối thoát.",
      },
      {
        question: "Nếu giai đoạn cuối chỉ cần 10 kết quả đầu tiên thì dừng pipeline thế nào?",
        answer: "Tạo context có cancel riêng, khi đủ 10 kết quả thì gọi cancel() và tiếp tục rút hết channel out (hay bỏ qua) cho tới khi nó được đóng, để các worker không kẹt ở lệnh gửi.",
      },
      {
        question: "Khi nào không nên dùng pipeline channel mà gọi tuần tự hay theo lô là đủ?",
        answer: "Khi khối lượng nhỏ, mỗi bước rất nhanh (chi phí channel lớn hơn công việc), hay downstream xử lý theo lô hiệu quả hơn (ghi DB theo batch). Pipeline đáng giá khi các giai đoạn có độ trễ I/O đáng kể và chồng lấn được.",
      },
    ],
  },

  // ---------- 3. Context ----------
  {
    id: "go-middle-02",
    level: "middle",
    section: "Context",
    topics: ["context", "cancellation"],
    question: "context.Context được truyền và dùng thế nào cho đúng? Vì sao phải gọi cancel() sau WithTimeout hay WithCancel kể cả khi thao tác đã xong, và phân biệt context.Canceled với context.DeadlineExceeded.",
    answer: "Truyền ctx làm tham số đầu tiên cho mọi hàm làm I/O hoặc có thể chạy lâu, từ handler xuống tận lời gọi DB hay HTTP. Không lưu ctx trong struct, không truyền nil (dùng context.TODO nếu chưa có), và chỉ dùng context value cho dữ liệu phạm vi request như trace id.",
    explanation: [
      "ctx mang ba thứ: tín hiệu hủy (client ngắt kết nối, request bị timeout), deadline, và giá trị theo request. Khi người dùng đóng trình duyệt, r.Context() bị hủy. Nếu bạn truyền nó xuống DB, query cũng bị hủy và không lãng phí tài nguyên.",
      "Lưu ctx trong struct làm vòng đời không rõ ràng: ctx của request nào, đã hết hạn chưa? Ngoại lệ là các struct đại diện cho chính một thao tác, như http.Request.",
      "Context value không phải nơi để truyền tham số tùy chọn hay dependency (logger, DB). Như vậy là phụ thuộc ẩn, không kiểm tra kiểu được. Dùng key kiểu riêng chưa export (type ctxKey struct{}) để tránh va chạm giữa các package.",
      "WithTimeout và WithCancel đăng ký context con với context cha và có thể tạo timer. Không gọi cancel thì tài nguyên chỉ được giải phóng khi timeout hết hạn hay context cha bị hủy. Với context cha sống lâu (context.Background của worker), mỗi lần quên là một rò rỉ nhỏ. Viết defer cancel() ngay sau khi tạo, go vet (lostcancel) cảnh báo khi quên.",
      "Phân biệt lỗi: context.Canceled là bị hủy chủ động (thường do client bỏ đi), context.DeadlineExceeded là hết thời gian. Nên đếm metric và log khác nhau, vì client hủy thường không phải lỗi của server. Timeout của context con không bao giờ dài hơn của context cha.",
    ],
    followUps: [
      {
        question: "context.WithoutCancel (Go 1.21) dùng khi nào?",
        answer: "Khi cần chạy một tác vụ tiếp sau khi request kết thúc (ghi audit, gửi event) mà vẫn giữ các giá trị của context (trace id) nhưng không bị hủy theo request. Tác vụ đó nên có timeout riêng.",
      },
      {
        question: "context.AfterFunc hay context.Cause giúp gì?",
        answer: "AfterFunc đăng ký hàm chạy khi context bị hủy (đóng kết nối, dọn tài nguyên) mà không cần goroutine chờ riêng. WithCancelCause và Cause cho biết lý do cụ thể context bị hủy, hữu ích khi debug.",
      },
      {
        question: "Có nên dùng context value để truyền logger hay DB không?",
        answer: "Không. Context value dành cho dữ liệu phạm vi request đi qua ranh giới API (trace id, user đã xác thực). Dependency như logger hay DB nên được truyền tường minh qua struct hay tham số, để phụ thuộc rõ ràng và kiểm tra kiểu được.",
      },
    ],
  },
  {
    id: "go-senior-01",
    level: "senior",
    section: "Context",
    topics: ["context", "deadline", "architecture"],
    question: "Deadline budget nên được phân bổ qua các dependency như thế nào?",
    answer: "Request có một tổng deadline (theo SLO). Mỗi lời gọi downstream nhận phần thời gian còn lại trừ đi khoảng dự phòng cho việc xử lý phía sau, chứ không đặt timeout cố định độc lập. Deadline được truyền qua ctx, và qua header (gRPC tự làm) sang service khác.",
    explanation: [
      "Ví dụ: API có SLO 1s. Nếu gọi auth 1s, gọi DB 1s, gọi recommendation 1s, mỗi cái đều 'hợp lệ' nhưng tổng có thể là 3s. Client đã bỏ đi từ lâu mà server vẫn làm việc vô ích.",
      "Dùng deadline từ ctx: deadline, ok := ctx.Deadline(), rồi tính thời gian còn lại. Nếu còn quá ít thì fail fast thay vì gọi một lời gọi chắc chắn sẽ timeout. Mỗi bước có thể có thêm giới hạn riêng nhỏ hơn bằng WithTimeout trên ctx cha.",
      "Lời gọi tùy chọn (gợi ý sản phẩm, quảng cáo) nên có timeout ngắn và fallback, để không ăn hết budget của phần cốt lõi. Retry chỉ thực hiện khi còn đủ budget cho một lần thử nữa.",
    ],
    followUps: [
      {
        question: "gRPC truyền deadline sang service khác thế nào?",
        answer: "Client gửi thời gian còn lại trong header grpc-timeout. Server tạo context với deadline tương ứng, nên mọi lời gọi tiếp theo trong chuỗi tự thừa hưởng phần còn lại. Với HTTP thuần phải tự truyền (header tùy chỉnh) và tự áp dụng.",
      },
      {
        question: "Fail fast khi deadline còn quá ít có lợi gì?",
        answer: "Không lãng phí tài nguyên của downstream cho một request chắc chắn sẽ timeout, giảm tải khi hệ thống đang quá tải, và trả lỗi sớm cho client để họ quyết định (thử lại, hiển thị lỗi).",
      },
      {
        question: "Chia deadline cho các lời gọi song song thế nào?",
        answer: "Các lời gọi song song có thể dùng chung phần thời gian còn lại, vì chúng chạy cùng lúc. Lời gọi tuần tự thì phải chia. Lời gọi tùy chọn nên có giới hạn riêng ngắn hơn để không chiếm phần của lời gọi bắt buộc.",
      },
    ],
  },

  // ---------- 4. HTTP & API ----------
  {
    id: "go-middle-09",
    level: "middle",
    section: "HTTP & API",
    topics: ["http-client", "timeout", "connection-reuse"],
    question: "Vì sao không nên tạo http.Client mới cho mỗi request, và không dùng http.DefaultClient trên production?",
    answer: "http.Client (qua Transport) giữ pool kết nối keep-alive để tái sử dụng TCP và TLS. Tạo mới mỗi lần thì mỗi request phải bắt tay lại từ đầu, và socket ở trạng thái TIME_WAIT tích tụ. DefaultClient không có timeout, nên một server treo có thể giữ goroutine của bạn mãi mãi.",
    explanation: [
      "Tạo một client dùng chung cho cả ứng dụng (hoặc một client cho mỗi downstream) và đặt Timeout tổng. Tùy chỉnh Transport khi cần: MaxIdleConnsPerHost mặc định chỉ 2, quá thấp cho service gọi nhiều tới cùng một host, dẫn tới liên tục mở kết nối mới dưới tải.",
      "Client.Timeout bao gồm cả việc đọc body. Có thể đặt timeout chi tiết hơn qua Transport: DialContext timeout, TLSHandshakeTimeout, ResponseHeaderTimeout. Và luôn truyền ctx qua http.NewRequestWithContext để hủy theo request gốc.",
      "Đo số kết nối mới so với số kết nối được tái sử dụng (httptrace.ClientTrace) nếu nghi ngờ pool không hiệu quả. Một nguyên nhân phổ biến khiến kết nối không được tái sử dụng là không đọc hết và đóng response body.",
    ],
    example: String.raw`var client = &http.Client{
	Timeout: 5 * time.Second,
	Transport: &http.Transport{
		MaxIdleConns:        100,
		MaxIdleConnsPerHost: 20,
		IdleConnTimeout:     90 * time.Second,
	},
}`,
    followUps: [
      {
        question: "Client.Timeout khác các timeout trong Transport thế nào?",
        answer: "Client.Timeout giới hạn toàn bộ request, gồm cả đọc body. Transport có DialContext timeout, TLSHandshakeTimeout, ResponseHeaderTimeout cho từng giai đoạn. Dùng cả hai: timeout giai đoạn để lỗi nhanh, timeout tổng làm chốt chặn.",
      },
      {
        question: "MaxIdleConnsPerHost mặc định là bao nhiêu và vì sao nên tăng?",
        answer: "Mặc định là 2. Service gọi nhiều tới cùng một host dưới tải cao sẽ liên tục đóng và mở kết nối mới, tốn bắt tay TCP và TLS, và tạo nhiều TIME_WAIT. Tăng lên theo mức đồng thời thực tế.",
      },
      {
        question: "httptrace giúp gì khi debug kết nối?",
        answer: "Gắn ClientTrace vào context để nhận callback ở từng giai đoạn: DNS, kết nối, TLS, lấy kết nối từ pool (có tái sử dụng không), byte đầu tiên của response. Biết chính xác thời gian bị mất ở đâu.",
      },
    ],
  },
  {
    id: "go-middle-32",
    level: "middle",
    section: "HTTP & API",
    topics: ["http-client", "response-body", "leak"],
    question: "Vì sao luôn phải đóng resp.Body, kể cả khi không cần đọc nó?",
    answer: "Body giữ kết nối TCP bên dưới. Không Close thì kết nối không trả về pool và goroutine đọc của Transport bị rò rỉ. Muốn kết nối được tái sử dụng thì còn nên đọc hết body (io.Copy(io.Discard, resp.Body)) trước khi đóng.",
    explanation: [
      "Mẫu chuẩn: kiểm tra err trước (khi err != nil thì resp là nil), sau đó defer resp.Body.Close(). Đóng body cả khi status code là lỗi, vì 4xx hay 5xx vẫn có body.",
      "Nếu đóng khi body chưa đọc hết, Transport sẽ đóng hẳn kết nối thay vì đưa lại vào pool, vì không biết còn bao nhiêu byte rác trên đường truyền. Với body nhỏ, đọc hết (có giới hạn bằng io.LimitReader) rồi đóng giúp tái sử dụng kết nối.",
      "Linter bodyclose phát hiện thiếu Close. Triệu chứng khi quên: số goroutine tăng dần (net/http.(*persistConn).readLoop), hết file descriptor, và latency tăng vì liên tục bắt tay TLS mới.",
    ],
    example: String.raw`resp, err := client.Do(req)
if err != nil {
	return err
}
defer resp.Body.Close()
if resp.StatusCode != http.StatusOK {
	io.Copy(io.Discard, io.LimitReader(resp.Body, 64<<10))
	return fmt.Errorf("upstream status %d", resp.StatusCode)
}
return json.NewDecoder(resp.Body).Decode(&out)`,
    followUps: [
      {
        question: "Vì sao phải kiểm tra err trước khi defer resp.Body.Close()?",
        answer: "Khi err khác nil, resp thường là nil, nên defer resp.Body.Close() đặt trước kiểm tra lỗi sẽ panic do truy cập nil.",
      },
      {
        question: "Đọc response body không giới hạn có rủi ro gì?",
        answer: "io.ReadAll trên body từ một dịch vụ lỗi hay độc hại có thể đọc hàng GB vào bộ nhớ. Bọc bằng io.LimitReader với giới hạn hợp lý cho loại response đó.",
      },
      {
        question: "Linter nào phát hiện quên đóng body?",
        answer: "bodyclose (có trong golangci-lint) phân tích tĩnh các đường đi mà response body không được đóng. Kết hợp metric số goroutine để phát hiện rò rỉ ở runtime.",
      },
    ],
  },
  {
    id: "go-middle-20",
    level: "middle",
    section: "HTTP & API",
    topics: ["json", "validation"],
    question: "Vì sao decode JSON thành công chưa có nghĩa input hợp lệ?",
    answer: "encoding/json bỏ qua field lạ, để field thiếu ở zero value, chấp nhận null cho nhiều kiểu, và không biết gì về quy tắc nghiệp vụ. Phải validate tường minh sau khi decode: field bắt buộc, khoảng giá trị, định dạng, độ dài.",
    explanation: [
      "Ví dụ: client gửi {\"quantity\": 0} hoặc quên hẳn field quantity, cả hai đều decode thành 0. Gửi \"emial\" (sai chính tả) thì field Email để trống mà không có lỗi gì. Logic phía sau xử lý dữ liệu sai một cách âm thầm.",
      "Các biện pháp: dec.DisallowUnknownFields() để bắt field lạ (phù hợp với API nội bộ, cân nhắc kỹ với API công khai vì ảnh hưởng tương thích), dùng con trỏ để phân biệt thiếu với zero, rồi gọi hàm Validate() hoặc thư viện như go-playground/validator.",
      "Kiểm tra cả việc còn dữ liệu thừa sau object đầu tiên: Decoder dừng sau một giá trị JSON, nên {\"a\":1}{\"b\":2} vẫn decode 'thành công'. Gọi dec.Decode thêm một lần và kỳ vọng io.EOF nếu cần chặt chẽ.",
    ],
    followUps: [
      {
        question: "DisallowUnknownFields có nên dùng cho API công khai không?",
        answer: "Cẩn thận: nó khiến client gửi thêm field (vì đang dùng phiên bản API mới hơn hay gõ sai) bị từ chối, làm giảm khả năng tương thích. Hợp với API nội bộ hay cấu hình nơi muốn bắt lỗi chính tả sớm.",
      },
      {
        question: "Phát hiện JSON thừa sau object đầu tiên thế nào?",
        answer: "Sau dec.Decode(&v) thành công, gọi dec.Decode(&struct{}{}) và kỳ vọng io.EOF. Nếu không phải EOF thì body còn dữ liệu thừa và nên từ chối.",
      },
      {
        question: "Có những thư viện validate phổ biến nào cho Go?",
        answer: "go-playground/validator dùng struct tag (validate:\"required,email\"), ozzo-validation dùng code Go thuần thay vì tag. Hoặc tự viết method Validate() error trên struct cho quy tắc phức tạp, dễ test và đọc hơn.",
      },
    ],
  },
  {
    id: "go-middle-12",
    level: "middle",
    section: "HTTP & API",
    topics: ["json", "pointer", "api-design"],
    question: "Khi nào dùng pointer field (*string, *int) trong struct request hoặc response?",
    answer: "Dùng khi cần phân biệt 'không gửi' (nil) với 'gửi giá trị zero' (\"\", 0, false). Trường hợp điển hình là API PATCH, nơi chỉ những field được gửi mới được cập nhật. Không cần phân biệt thì dùng kiểu giá trị cho đơn giản và an toàn.",
    explanation: [
      "PATCH /users/1 với {\"nickname\": \"\"} nghĩa là xóa nickname, còn {} nghĩa là giữ nguyên. Với field kiểu string, hai trường hợp không phân biệt được. Field *string cho nil khi không gửi, và trỏ tới \"\" khi gửi chuỗi rỗng.",
      "Cái giá: phải kiểm tra nil ở mọi chỗ dùng, nếu quên là panic. Muốn phân biệt cả 'không gửi', 'gửi null', và 'gửi giá trị' thì cần kiểu Optional tự viết với UnmarshalJSON, hoặc dùng JSON Merge Patch hay JSON Patch.",
      "Với response, omitempty kết hợp với pointer quyết định field được bỏ đi hay hiện ra với giá trị zero. Hãy thống nhất quy ước cho cả API: field không có giá trị thì là null, bị bỏ đi, hay có giá trị mặc định. Client sẽ phụ thuộc vào quy ước đó.",
    ],
    followUps: [
      {
        question: "omitempty và omitzero (Go 1.24) khác nhau thế nào?",
        answer: "omitempty bỏ field khi giá trị là 'rỗng' theo định nghĩa của encoding/json (0, \"\", nil, slice và map rỗng), nhưng không áp dụng cho struct như time.Time. omitzero bỏ field khi là zero value của kiểu đó, kể cả struct, hoặc theo method IsZero() nếu có.",
      },
      {
        question: "Phân biệt 'không gửi', 'gửi null' và 'gửi giá trị' thế nào?",
        answer: "Con trỏ chỉ phân biệt được hai trường hợp. Cần kiểu tùy chỉnh (Optional[T] có cờ Set và Null) implement UnmarshalJSON, hoặc decode vào map[string]json.RawMessage để biết key nào có mặt.",
      },
      {
        question: "Có nên dùng chung struct cho request, response và model DB không?",
        answer: "Không. Thêm cột nhạy cảm vào model là tự động lộ ra API, đổi tên field khi refactor làm đổi JSON, và quy tắc validate khác nhau giữa tạo và cập nhật. Tách DTO cho API và ánh xạ sang model nội bộ.",
      },
    ],
  },
  {
    id: "go-middle-33",
    level: "middle",
    section: "HTTP & API",
    topics: ["http", "middleware"],
    question: "Middleware trong net/http được viết như thế nào, và thứ tự các middleware có quan trọng không?",
    answer: "Middleware là hàm nhận một http.Handler và trả về một http.Handler mới bọc quanh nó, làm việc trước và sau khi gọi next.ServeHTTP. Thứ tự rất quan trọng: lớp ngoài cùng chạy trước tiên và kết thúc sau cùng.",
    explanation: [
      "Thứ tự hợp lý thường là: recover (ngoài cùng, để bắt panic của mọi lớp bên trong), rồi request id hoặc tracing, logging, đo metric, timeout hoặc giới hạn body, xác thực, phân quyền, và cuối cùng là handler. Đặt logging bên trong auth thì request bị từ chối sẽ không được log.",
      "Muốn biết status code mà handler trả về để log hoặc tính metric thì phải bọc ResponseWriter trong một struct ghi lại status khi WriteHeader được gọi. Chú ý giữ các interface tùy chọn như http.Flusher (hoặc dùng http.ResponseController từ Go 1.20).",
      "Truyền dữ liệu từ middleware xuống handler qua context, ví dụ user đã xác thực. Dùng key có kiểu riêng, và cung cấp hàm truy xuất có kiểu rõ ràng (UserFromContext(ctx)) thay vì để handler tự type assert.",
    ],
    example: String.raw`func Logging(log *slog.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			start := time.Now()
			next.ServeHTTP(w, r)
			log.Info("request", "method", r.Method, "path", r.URL.Path,
				"duration", time.Since(start))
		})
	}
}`,
    followUps: [
      {
        question: "Bọc ResponseWriter để lấy status code có bẫy gì?",
        answer: "Wrapper đơn giản có thể làm mất các interface tùy chọn như http.Flusher, http.Hijacker, khiến SSE hay WebSocket không hoạt động. Dùng http.ResponseController (Go 1.20) hay thư viện như felixge/httpsnoop.",
      },
      {
        question: "Router của thư viện chuẩn từ Go 1.22 hỗ trợ gì?",
        answer: "http.ServeMux hỗ trợ method trong pattern (\"GET /users/{id}\") và wildcard lấy bằng r.PathValue(\"id\"), đủ cho nhiều service mà không cần thư viện router bên ngoài.",
      },
      {
        question: "Áp middleware cho một nhóm route thế nào với ServeMux chuẩn?",
        answer: "Tạo một ServeMux con cho nhóm đó, bọc bằng middleware, rồi mount vào mux chính với tiền tố (dùng http.StripPrefix nếu cần). Hoặc viết hàm tiện ích nhận danh sách middleware và áp theo thứ tự.",
      },
    ],
  },
  {
    id: "go-senior-08",
    level: "senior",
    section: "HTTP & API",
    topics: ["security", "json", "resource-limits"],
    question: "Vì sao json.NewDecoder(r.Body) trực tiếp từ request vẫn cần đặt giới hạn?",
    answer: "Không giới hạn thì client có thể gửi body hàng GB, hoặc JSON lồng rất sâu, hoặc một mảng có hàng triệu phần tử, làm cạn bộ nhớ và CPU của server. Đây là một kiểu DoS. Hãy bọc body bằng http.MaxBytesReader và đặt timeout đọc ở server.",
    explanation: [
      "http.MaxBytesReader(w, r.Body, 1<<20) trả lỗi khi vượt 1MB và báo server đóng kết nối. Từ Go 1.19, có thể dùng errors.As với *http.MaxBytesError để trả 413 Payload Too Large thay vì 400 chung chung.",
      "Giới hạn kích thước chưa đủ: 1MB JSON chỉ toàn số nhỏ có thể thành hàng trăm nghìn phần tử slice. Hãy validate số phần tử sau khi decode, và giới hạn phân trang cùng batch size ở tầng nghiệp vụ.",
      "Kết hợp với giới hạn ở tầng server (ReadTimeout, ReadHeaderTimeout, MaxHeaderBytes) và ở reverse proxy (client_max_body_size của nginx). Phòng thủ nhiều lớp vì mỗi lớp có thể bị cấu hình sai.",
    ],
    example: String.raw`r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
dec := json.NewDecoder(r.Body)
dec.DisallowUnknownFields()
if err := dec.Decode(&req); err != nil {
	var tooBig *http.MaxBytesError
	if errors.As(err, &tooBig) {
		http.Error(w, "payload too large", http.StatusRequestEntityTooLarge)
		return
	}
	http.Error(w, "invalid json", http.StatusBadRequest)
	return
}`,
    followUps: [
      {
        question: "Giới hạn độ sâu JSON lồng nhau trong Go thế nào?",
        answer: "encoding/json có giới hạn độ sâu nội bộ (10.000) để chống tràn stack, nhưng vẫn khá lớn. Kết hợp giới hạn kích thước body, và với cấu trúc linh hoạt (map[string]any) thì tự kiểm tra độ sâu hay dùng decoder streaming có giới hạn.",
      },
      {
        question: "Trả 413 thay vì 400 khi body quá lớn có ý nghĩa gì?",
        answer: "Client biết chính xác nguyên nhân (giảm kích thước, chia nhỏ upload), và monitoring phân biệt được lỗi do client gửi quá lớn với lỗi định dạng.",
      },
      {
        question: "Giới hạn kích thước ở reverse proxy và ở ứng dụng có thừa không?",
        answer: "Không thừa. Proxy chặn sớm và rẻ, nhưng cấu hình có thể sai hay bị đi vòng (gọi thẳng vào service nội bộ). Ứng dụng là lớp bảo vệ cuối và có thể đặt giới hạn khác nhau theo từng endpoint.",
      },
    ],
  },
  {
    id: "go-senior-24",
    level: "senior",
    section: "HTTP & API",
    topics: ["http-server", "timeout", "slowloris"],
    question: "Vì sao http.ListenAndServe mặc định không an toàn cho server public? Cần cấu hình gì?",
    answer: "http.Server mặc định không có timeout nào, nên client chậm (hay kẻ tấn công Slowloris) có thể giữ kết nối mở vô thời hạn và làm cạn tài nguyên. Hãy tạo http.Server tường minh với ReadHeaderTimeout, ReadTimeout, WriteTimeout, IdleTimeout và MaxHeaderBytes.",
    explanation: [
      "Slowloris gửi header từng byte một, chậm rãi, mở hàng nghìn kết nối như vậy. Không có ReadHeaderTimeout thì mỗi kết nối giữ một goroutine cùng buffer mãi mãi. gosec cảnh báo trường hợp này với rule G112.",
      "ReadHeaderTimeout (vài giây) là quan trọng nhất. ReadTimeout tính cả body, nên với endpoint upload lớn thì cần cấu hình theo từng endpoint (http.ResponseController.SetReadDeadline). WriteTimeout nên lớn hơn thời gian xử lý tối đa của handler, nếu không response dài sẽ bị cắt.",
      "Timeout của server không hủy logic đang chạy trong handler. Dùng http.TimeoutHandler hoặc context.WithTimeout bên trong để giới hạn thời gian xử lý. Nếu có reverse proxy hay load balancer phía trước, timeout của chúng cũng phải được cấu hình nhất quán với server.",
    ],
    example: String.raw`srv := &http.Server{
	Addr:              ":8080",
	Handler:           mux,
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       15 * time.Second,
	WriteTimeout:      30 * time.Second,
	IdleTimeout:       120 * time.Second,
	MaxHeaderBytes:    1 << 20,
}`,
    followUps: [
      {
        question: "WriteTimeout ngắn gây vấn đề gì với endpoint streaming hay tải file lớn?",
        answer: "WriteTimeout tính từ cuối việc đọc header tới khi ghi xong response. Response kéo dài (SSE, tải file) sẽ bị cắt giữa chừng. Dùng http.ResponseController.SetWriteDeadline để gia hạn riêng cho các endpoint đó.",
      },
      {
        question: "http.TimeoutHandler làm gì?",
        answer: "Bọc handler và trả 503 nếu handler không xong trong thời gian quy định, đồng thời hủy context của request. Handler vẫn phải tôn trọng context để thật sự dừng việc đang làm.",
      },
      {
        question: "IdleTimeout quan hệ thế nào với keep-alive timeout của load balancer?",
        answer: "IdleTimeout của server nên dài hơn idle timeout của load balancer phía trước. Nếu server đóng kết nối idle trước, load balancer có thể gửi request vào kết nối vừa bị đóng và trả 502 lẻ tẻ.",
      },
    ],
  },
  {
    id: "go-senior-05",
    level: "senior",
    section: "HTTP & API",
    topics: ["http-client", "retry", "resilience"],
    question: "Retry cho HTTP client trong Go cần những điều kiện gì?",
    answer: "Chỉ retry lỗi tạm thời (lỗi mạng, timeout, 502/503/504, 429 kèm Retry-After). Chỉ retry thao tác idempotent hoặc có idempotency key. Dùng exponential backoff có jitter, giới hạn số lần và tôn trọng deadline của ctx. Request có body phải tạo lại được body cho mỗi lần thử.",
    explanation: [
      "Body của request là io.Reader và đã bị đọc hết ở lần thử đầu, nên gửi lại sẽ thành body rỗng. Dùng req.GetBody (http.NewRequest tự đặt khi body là bytes.Reader hoặc strings.Reader), hoặc giữ []byte rồi tạo reader mới mỗi lần.",
      "Mỗi lần thất bại phải đóng body của response trước khi thử lại, nếu không kết nối bị rò. Trước mỗi lần chờ backoff, kiểm tra ctx còn đủ thời gian không. Ngủ bằng select giữa timer và ctx.Done(), không dùng time.Sleep vì nó không hủy được.",
      "Đừng retry 4xx (ngoài 408 và 429), vì retry không sửa được request sai. Đếm số lần retry bằng metric. Retry tăng đột biến là tín hiệu sớm của sự cố downstream, và một retry budget toàn cục giúp tránh retry storm.",
    ],
    followUps: [
      {
        question: "req.GetBody được đặt tự động khi nào?",
        answer: "http.NewRequest tự đặt GetBody khi body là *bytes.Buffer, *bytes.Reader hay *strings.Reader. Với io.Reader tùy ý thì không, nên retry sẽ gửi body rỗng nếu không tự xử lý.",
      },
      {
        question: "Có thư viện retry nào cho HTTP client trong Go?",
        answer: "hashicorp/go-retryablehttp bọc http.Client với retry, backoff, tôn trọng Retry-After và tự tạo lại body. Vẫn cần cấu hình đúng điều kiện retry và giới hạn tổng thời gian.",
      },
      {
        question: "Ngủ giữa các lần retry thế nào để vẫn hủy được?",
        answer: "Dùng select giữa time.NewTimer(backoff).C và ctx.Done(), thay vì time.Sleep. Context bị hủy thì dừng ngay và trả lỗi, không chờ hết thời gian backoff.",
      },
    ],
  },
  {
    id: "go-senior-07",
    level: "senior",
    section: "HTTP & API",
    topics: ["api-design", "versioning", "json"],
    question: "Làm sao tiến hóa một Go JSON API mà không phá client?",
    answer: "Chỉ thêm field tùy chọn mới, không đổi tên hay kiểu của field cũ. Giữ tag json ổn định độc lập với tên field Go. Tách struct API (DTO) khỏi struct domain hay DB. Thay đổi phá vỡ thì thêm song song rồi gỡ dần, hoặc dùng version mới của endpoint.",
    explanation: [
      "Dùng chung một struct cho DB model và response là nguồn gốc phổ biến của thay đổi vô tình phá vỡ: thêm cột password_hash vào struct là nó lộ ra API. Đổi tên field Go khi refactor cũng làm đổi tên JSON nếu không có tag.",
      "Tag json nên được đặt tường minh cho mọi field. omitempty cũng là một phần hợp đồng, vì thêm hay bỏ nó làm thay đổi việc field xuất hiện hay vắng mặt. Enum dạng chuỗi tốt hơn số, và phía client cần xử lý được giá trị chưa biết.",
      "Có thể viết test golden file: serialize response mẫu rồi so với file JSON đã commit. Mọi thay đổi định dạng sẽ hiện ra trong code review thay vì lọt ra production.",
    ],
    followUps: [
      {
        question: "Golden file test cho JSON API làm thế nào?",
        answer: "Serialize response mẫu, so sánh với file JSON đã commit trong testdata. Có cờ -update để ghi lại file khi thay đổi là có chủ đích. Mọi thay đổi định dạng hiện ra trong diff của PR.",
      },
      {
        question: "Đổi kiểu một field từ số sang chuỗi an toàn thế nào?",
        answer: "Thêm field mới kiểu chuỗi song song (amount_str), cập nhật client dần, rồi mới bỏ field cũ. Không đổi kiểu của field hiện có vì client parse theo kiểu cũ sẽ lỗi.",
      },
      {
        question: "Có nên dùng số thay vì chuỗi cho id 64 bit trong JSON không?",
        answer: "Không nên. JavaScript dùng số thực 64 bit, nên số nguyên lớn hơn 2^53 bị mất độ chính xác. Trả id dạng chuỗi (tag json:\",string\" hay kiểu riêng) để client JavaScript nhận đúng.",
      },
    ],
  },
  {
    id: "go-senior-19",
    level: "senior",
    section: "HTTP & API",
    topics: ["security", "tls"],
    question: "TLS client trong Go cần kiểm tra gì ngoài việc dùng https://?",
    answer: "Không bao giờ đặt InsecureSkipVerify = true trên production. Kiểm tra hostname khớp với chứng chỉ (mặc định đã có). Đặt MinVersion TLS 1.2 trở lên. Dùng CA pool phù hợp cho dịch vụ nội bộ. Cân nhắc mTLS hoặc certificate pinning cho kết nối service-to-service nhạy cảm.",
    explanation: [
      "InsecureSkipVerify thường được thêm vào để 'chữa' lỗi chứng chỉ self-signed ở môi trường dev, rồi bị quên luôn ở đó. Khi đó TLS chỉ còn mã hóa mà không xác thực bên kia, nên kẻ tấn công man-in-the-middle có thể đọc và sửa mọi thứ. Hãy thêm CA nội bộ vào RootCAs.",
      "Go mặc định đã có cấu hình an toàn (kiểm tra chain, hostname, cipher suite hiện đại). Rủi ro chủ yếu nằm ở việc tự tạo tls.Config rồi tắt bớt các kiểm tra. Đặt ServerName đúng khi kết nối qua IP hoặc qua proxy.",
      "mTLS: client trình chứng chỉ để server xác thực, thường đi kèm service mesh hoặc SPIFFE. Cần có quy trình xoay vòng chứng chỉ tự động, và giám sát ngày hết hạn. Chứng chỉ hết hạn là nguyên nhân sự cố rất phổ biến.",
    ],
    followUps: [
      {
        question: "Thêm CA nội bộ vào tls.Config thế nào?",
        answer: "Tạo x509.CertPool từ hệ thống (SystemCertPool), AppendCertsFromPEM với chứng chỉ CA nội bộ, rồi gán vào RootCAs. Không tắt kiểm tra và không thay thế toàn bộ CA hệ thống nếu vẫn cần gọi dịch vụ công khai.",
      },
      {
        question: "Vì sao phải đặt ServerName khi kết nối qua IP?",
        answer: "Go dùng ServerName để gửi SNI và kiểm tra tên trong chứng chỉ. Kết nối tới IP mà chứng chỉ chỉ có tên miền sẽ thất bại kiểm tra hostname, và cách sai là tắt kiểm tra. Cách đúng là đặt ServerName đúng tên trong chứng chỉ.",
      },
      {
        question: "Giám sát ngày hết hạn chứng chỉ client trong mTLS thế nào?",
        answer: "Xuất metric thời gian còn lại của chứng chỉ đang dùng (đọc NotAfter), cảnh báo trước vài tuần, và tự động xoay vòng. Ứng dụng nên nạp lại chứng chỉ mà không cần restart (dùng GetClientCertificate trong tls.Config).",
      },
    ],
  },
  {
    id: "go-senior-29",
    level: "senior",
    section: "HTTP & API",
    topics: ["grpc", "interceptors", "status-codes", "streaming"],
    question: "Xây dựng service gRPC trong Go cho production cần quan tâm những gì: deadline, mã lỗi (status codes), interceptor cho logging, auth và metric, keepalive, cân bằng tải, và backpressure trong streaming?",
    answer: "Client luôn đặt deadline cho mọi lời gọi, server tôn trọng ctx. Trả lỗi bằng status.Error với mã chuẩn (NotFound, InvalidArgument, Unavailable, DeadlineExceeded, ResourceExhausted), vì client và retry policy dựa vào mã đó. Dùng interceptor (unary và stream) cho logging, tracing (OpenTelemetry), metric, xác thực, recover panic. Cấu hình keepalive cho kết nối dài hạn, cân bằng tải phía client (round_robin với headless service) hay qua proxy L7. Streaming có flow control của HTTP/2, nhưng server vẫn phải tôn trọng ctx và tốc độ của client.",
    explanation: [
      "Mã lỗi quyết định hành vi: retry policy của gRPC chỉ retry các mã được cấu hình (thường là Unavailable). Trả Unknown hay Internal cho mọi lỗi khiến client không phân biệt được lỗi tạm thời với lỗi dữ liệu. Có thể đính kèm chi tiết có cấu trúc (errdetails.BadRequest với lỗi từng field).",
      "Kết nối dài hạn: một ClientConn dùng chung cho cả ứng dụng (tạo mới mỗi request là sai). Kết nối HTTP/2 duy nhất dồn tải vào một backend, nên cần client-side load balancing hay proxy L7, và server đặt MaxConnectionAge để client định kỳ kết nối lại và phân bố lại tải.",
      "Streaming: Send() của server chặn khi cửa sổ flow control của HTTP/2 đầy (client đọc chậm), đây là backpressure tự nhiên. Nhưng nếu server đọc từ nguồn nhanh vào buffer không giới hạn để gửi dần thì vẫn tràn bộ nhớ. Kiểm tra ctx.Done() trong vòng lặp gửi để dừng khi client bỏ đi.",
      "Tiến hóa API bằng protobuf: không đổi số field, không tái sử dụng số của field đã xóa (đánh dấu reserved), thêm field mới là tương thích ngược. Dùng buf để lint và kiểm tra thay đổi phá vỡ trong CI.",
    ],
    example: "conn, err := grpc.NewClient(\"dns:///orders.shop.svc.cluster.local:9090\",\n\tgrpc.WithTransportCredentials(creds),\n\tgrpc.WithDefaultServiceConfig(`{\"loadBalancingConfig\":[{\"round_robin\":{}}]}`),\n\tgrpc.WithStatsHandler(otelgrpc.NewClientHandler()),\n)\n\nctx, cancel := context.WithTimeout(ctx, 800*time.Millisecond)\ndefer cancel()\nresp, err := client.GetOrder(ctx, &pb.GetOrderRequest{Id: id})\nif status.Code(err) == codes.NotFound {\n\treturn nil, ErrOrderNotFound\n}",
    followUps: [
      {
        question: "Trả lỗi gRPC kèm chi tiết theo từng field thế nào?",
        answer: "Tạo status với mã InvalidArgument rồi WithDetails(&errdetails.BadRequest{FieldViolations: ...}). Client dùng status.FromError rồi đọc Details() để hiển thị lỗi theo field. Đây là cách chuẩn thay vì nhồi JSON vào thông điệp lỗi.",
      },
      {
        question: "gRPC qua trình duyệt hay cho client không hỗ trợ HTTP/2 thì sao?",
        answer: "Dùng gRPC-Web qua proxy (Envoy) hay ConnectRPC (hỗ trợ cả gRPC, gRPC-Web và giao thức Connect dựa trên HTTP/1.1 với JSON), hoặc grpc-gateway sinh REST API từ định nghĩa proto.",
      },
      {
        question: "Health check cho service gRPC trên Kubernetes thế nào?",
        answer: "Implement grpc.health.v1.Health service (có sẵn trong grpc-go), và Kubernetes 1.24 trở lên hỗ trợ probe kiểu grpc gọi trực tiếp service này, không cần endpoint HTTP riêng hay công cụ grpc_health_probe.",
      },
    ],
  },

  // ---------- 5. Database & messaging ----------
  {
    id: "go-middle-10",
    level: "middle",
    section: "Database & messaging",
    topics: ["database", "transaction", "context"],
    question: "Transaction với database/sql trong Go nên được viết như thế nào?",
    answer: "Dùng db.BeginTx(ctx, opts) với ctx của request. Defer tx.Rollback() ngay sau khi begin (sau khi commit thì Rollback không làm gì). Mọi câu lệnh bên trong phải dùng tx.ExecContext hoặc tx.QueryContext chứ không phải db.",
    explanation: [
      "ctx bị hủy (client bỏ đi, timeout) thì driver tự rollback transaction. Không truyền ctx thì transaction có thể chạy tiếp và giữ lock dù không còn ai chờ kết quả.",
      "Lỗi hay gặp: gọi db.Exec thay vì tx.Exec bên trong transaction. Câu lệnh đó chạy trên một connection khác, ngoài transaction, nên không rollback được, và có thể deadlock với chính transaction đang giữ lock.",
      "Một transaction chiếm một connection suốt từ lúc begin tới lúc commit. Giữ transaction ngắn, không làm I/O bên ngoài bên trong. Đóng gói thành hàm helper như WithTx(ctx, db, func(tx *sql.Tx) error) để không ai quên rollback.",
    ],
    example: String.raw`func WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback() // no-op sau Commit
	if err := fn(tx); err != nil {
		return err
	}
	return tx.Commit()
}`,
    followUps: [
      {
        question: "Vì sao gọi db.Exec thay vì tx.Exec trong transaction là lỗi nghiêm trọng?",
        answer: "db.Exec chạy trên một kết nối khác của pool, ngoài transaction, nên không được rollback cùng transaction và không thấy dữ liệu chưa commit của nó. Còn có thể deadlock nếu câu lệnh đó chạm hàng mà transaction đang khóa.",
      },
      {
        question: "Đặt isolation level cho transaction trong Go thế nào?",
        answer: "db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelSerializable, ReadOnly: true}). Driver chuyển thành câu lệnh tương ứng của DB. Với Serializable thì cần hàm retry khi gặp lỗi serialization.",
      },
      {
        question: "Có nên dùng ORM trong Go không?",
        answer: "Tùy đội: database/sql hay sqlx, pgx cho kiểm soát tối đa. sqlc sinh code Go an toàn kiểu từ câu SQL viết tay. GORM, ent cho năng suất với CRUD. Nhiều đội Go ưu tiên sqlc hay pgx vì rõ ràng và dễ tối ưu.",
      },
    ],
  },
  {
    id: "go-middle-34",
    level: "middle",
    section: "Database & messaging",
    topics: ["database", "rows", "errors"],
    question: "Khi dùng db.QueryContext, những lỗi nào hay bị bỏ sót?",
    answer: "Quên rows.Close() (giữ connection), quên kiểm tra rows.Err() sau vòng lặp (bỏ sót lỗi xảy ra giữa chừng), và không xử lý sql.ErrNoRows của QueryRow. Ngoài ra còn quét NULL vào kiểu không nullable, gây lỗi Scan.",
    explanation: [
      "for rows.Next() kết thúc cả khi hết dữ liệu lẫn khi có lỗi mạng giữa chừng. Chỉ rows.Err() mới cho biết đó là trường hợp nào. Bỏ qua nó thì có thể trả về danh sách thiếu mà tưởng là đầy đủ.",
      "Mỗi *sql.Rows chưa đóng giữ một connection của pool. Return sớm mà không defer rows.Close() sẽ làm pool cạn dần dưới tải. Triệu chứng là request chờ connection mãi, và metric WaitCount của db.Stats() tăng.",
      "Cột có thể NULL thì scan vào sql.NullString hoặc *string (hoặc dùng COALESCE trong SQL). QueryRow(...).Scan trả về sql.ErrNoRows khi không có hàng. Đó thường là trường hợp nghiệp vụ hợp lệ (không tìm thấy), nên cần chuyển thành lỗi domain chứ không phải lỗi 500.",
    ],
    example: String.raw`rows, err := db.QueryContext(ctx, "SELECT id, nickname FROM users WHERE team_id = $1", teamID)
if err != nil {
	return nil, err
}
defer rows.Close()
var users []User
for rows.Next() {
	var u User
	var nick sql.NullString
	if err := rows.Scan(&u.ID, &nick); err != nil {
		return nil, err
	}
	u.Nickname = nick.String
	users = append(users, u)
}
return users, rows.Err()`,
    followUps: [
      {
        question: "QueryRowContext có cần đóng gì không?",
        answer: "Không cần đóng tường minh: *sql.Row tự giải phóng kết nối khi Scan được gọi. Nhưng phải gọi Scan, nếu không kết nối chưa được trả lại pool.",
      },
      {
        question: "pgx khác database/sql với lib/pq thế nào?",
        answer: "pgx là driver PostgreSQL hiện đại, có giao diện riêng nhanh hơn (hỗ trợ COPY, batch, kiểu dữ liệu PostgreSQL đầy đủ như mảng và JSONB) và cũng dùng được qua database/sql. lib/pq đã ở chế độ bảo trì.",
      },
      {
        question: "Scan vào struct tự động theo tên cột thế nào?",
        answer: "database/sql không hỗ trợ, phải Scan từng cột. sqlx (StructScan), pgx.CollectRows với RowToStructByName, hay sqlc sinh sẵn code giúp làm việc này an toàn hơn.",
      },
    ],
  },
  {
    id: "go-senior-06",
    level: "senior",
    section: "Database & messaging",
    topics: ["database", "connection-pool", "metrics"],
    question: "Những metric nào cho thấy database connection pool là bottleneck? Cấu hình pool thế nào?",
    answer: "Từ db.Stats(): WaitCount và WaitDuration tăng (request phải chờ connection), InUse thường xuyên bằng MaxOpenConnections, MaxIdleClosed cao (đóng mở kết nối liên tục). Cấu hình SetMaxOpenConns, SetMaxIdleConns, SetConnMaxLifetime và SetConnMaxIdleTime một cách tường minh.",
    explanation: [
      "Mặc định MaxOpenConns không giới hạn, nên khi tải tăng service có thể mở hàng nghìn kết nối và đánh sập DB. MaxIdleConns mặc định là 2, quá thấp, nên kết nối bị đóng rồi mở lại liên tục. Đặt MaxIdle bằng hoặc gần MaxOpen cho service có tải ổn định.",
      "ConnMaxLifetime (vài phút) giúp kết nối được làm mới định kỳ, cân bằng lại sau khi DB failover, và tránh bị firewall hoặc load balancer cắt kết nối im lặng. Nó nên ngắn hơn idle timeout của các thành phần mạng ở giữa.",
      "Nếu WaitDuration cao, trước khi tăng pool hãy kiểm tra connection đang bị giữ lâu vì đâu: transaction dài, rows không được đóng, gọi HTTP trong transaction. Nhớ nhân với số instance để không vượt max_connections của DB.",
    ],
    followUps: [
      {
        question: "SetConnMaxIdleTime khác SetConnMaxLifetime thế nào?",
        answer: "MaxIdleTime đóng kết nối đã nhàn rỗi quá lâu, giúp pool co lại sau đợt cao điểm. MaxLifetime đóng kết nối đã tồn tại quá lâu dù đang được dùng thường xuyên, giúp làm mới và cân bằng lại sau failover hay khi DNS thay đổi.",
      },
      {
        question: "Xuất db.Stats() thành metric thế nào?",
        answer: "Định kỳ đọc db.Stats() và xuất các trường OpenConnections, InUse, Idle, WaitCount, WaitDuration, MaxIdleClosed thành metric Prometheus. Có collector sẵn trong client_golang (collectors.NewDBStatsCollector).",
      },
      {
        question: "Đặt MaxOpenConns bao nhiêu cho một service?",
        answer: "Tính từ giới hạn của DB chia cho số instance (kể cả khi autoscale tối đa), trừ phần dự phòng cho công cụ và kết nối khác. Rồi điều chỉnh theo đo lường: WaitDuration cao nhưng DB còn dư thì tăng, DB quá tải thì giảm.",
      },
    ],
  },
  {
    id: "go-senior-16",
    level: "senior",
    section: "Database & messaging",
    topics: ["database", "transaction", "external-call"],
    question: "Vì sao không nên giữ DB transaction trong lúc gọi HTTP sang service khác?",
    answer: "Transaction giữ một connection cùng các lock trên DB suốt thời gian gọi HTTP. Downstream chậm thì lock bị giữ lâu, các request khác bị chặn, pool cạn, và sự cố lan sang DB. HTTP cũng không rollback được: nếu transaction rollback sau khi gọi thành công, hai hệ thống lệch nhau.",
    explanation: [
      "Kịch bản sự cố: cổng thanh toán chậm từ 200ms lên 10s. Mỗi request giữ transaction (và FOR UPDATE trên đơn hàng) 10s, nên chỉ cần 20 request là hết pool 20 kết nối. Toàn bộ service, kể cả những endpoint không liên quan tới thanh toán, đều ngừng phục vụ.",
      "Cách thiết kế lại: tách thành các bước. (1) Transaction ngắn ghi trạng thái 'đang xử lý' và commit. (2) Gọi HTTP bên ngoài transaction, với idempotency key. (3) Transaction ngắn thứ hai ghi kết quả. Kèm job đối soát cho những đơn kẹt ở trạng thái trung gian.",
      "Nếu cần đảm bảo 'đã ghi DB thì chắc chắn sẽ gọi bên ngoài', dùng outbox: ghi yêu cầu vào bảng outbox trong transaction, rồi worker gọi HTTP sau và retry khi lỗi.",
    ],
    followUps: [
      {
        question: "Làm sao phát hiện trong codebase các chỗ gọi HTTP bên trong transaction?",
        answer: "Review các hàm nhận *sql.Tx, tìm lời gọi client HTTP hay gRPC trong phạm vi đó. Đo thời gian transaction (span tracing của transaction bao quanh span HTTP là dấu hiệu rõ). Có thể viết rule phân tích tĩnh cho mẫu code của dự án.",
      },
      {
        question: "Trạng thái trung gian (đang xử lý thanh toán) bị kẹt thì xử lý thế nào?",
        answer: "Job đối soát định kỳ tìm bản ghi ở trạng thái trung gian quá lâu, hỏi lại hệ thống ngoài bằng idempotency key để biết kết quả thật, rồi cập nhật trạng thái cuối hay chuyển sang xử lý thủ công.",
      },
      {
        question: "Outbox giúp gì trong trường hợp này?",
        answer: "Ghi yêu cầu gọi bên ngoài vào bảng outbox cùng transaction với thay đổi dữ liệu, rồi worker riêng gọi HTTP và retry khi lỗi. Transaction chính ngắn và không phụ thuộc vào tốc độ của hệ thống ngoài.",
      },
    ],
  },
  {
    id: "go-senior-10",
    level: "senior",
    section: "Database & messaging",
    topics: ["event-driven", "idempotency", "at-least-once"],
    question: "Consumer xử lý message theo ngữ nghĩa at-least-once cần được thiết kế thế nào?",
    answer: "Vì message có thể đến nhiều lần, xử lý phải idempotent: lưu message id đã xử lý (dùng unique constraint), hoặc thiết kế thao tác để chạy lại vẫn ra cùng kết quả (upsert, set trạng thái thay vì cộng dồn). Chỉ commit offset hoặc ack sau khi xử lý xong. Có chiến lược riêng cho message lỗi (retry, dead letter queue).",
    explanation: [
      "Message bị giao lại khi consumer crash sau khi xử lý nhưng trước khi ack, khi rebalance, hoặc khi producer retry. 'Exactly-once' của broker thường chỉ đúng trong phạm vi của broker, không bao gồm side effect lên DB hay API của bạn.",
      "Mẫu phổ biến: trong cùng một DB transaction, INSERT INTO processed_messages (id) (unique), cập nhật dữ liệu nghiệp vụ, rồi commit. Nếu INSERT vi phạm unique thì bỏ qua message đó. Sau khi commit mới ack. Crash ở giữa thì message được giao lại và bị chặn bởi unique.",
      "Thứ tự: Kafka chỉ đảm bảo thứ tự trong một partition. Xử lý song song nhiều message của cùng một key có thể đảo thứ tự. Hãy partition theo entity id, xử lý tuần tự theo key, hoặc dùng version hay timestamp để bỏ qua cập nhật cũ hơn bản đã có.",
    ],
    followUps: [
      {
        question: "Commit offset Kafka sau khi xử lý từng message hay theo lô?",
        answer: "Theo lô thì hiệu quả hơn nhiều, nhưng khi crash phải xử lý lại cả lô, nên idempotency là bắt buộc. Commit sau mỗi message an toàn hơn về số lượng xử lý lại nhưng tốn round-trip.",
      },
      {
        question: "Xử lý song song nhiều message nhưng giữ thứ tự theo key thế nào?",
        answer: "Phân phối message vào N worker theo hash của key (cùng key luôn vào cùng worker), mỗi worker xử lý tuần tự. Chỉ commit offset tới vị trí mà mọi message trước đó đã xử lý xong.",
      },
      {
        question: "Thư viện Kafka phổ biến cho Go là gì?",
        answer: "franz-go (thuần Go, hiệu năng cao, đầy đủ tính năng), segmentio/kafka-go (đơn giản), confluent-kafka-go (bọc librdkafka bằng cgo). Hiện nhiều đội chọn franz-go.",
      },
    ],
  },

  // ---------- 6. Testing ----------
  {
    id: "go-middle-11",
    level: "middle",
    section: "Testing",
    topics: ["testing", "table-driven-test"],
    question: "Table-driven test trong Go là gì và có lợi gì?",
    answer: "Gom các trường hợp test thành một slice struct (tên, input, kết quả mong đợi), rồi lặp qua và chạy mỗi trường hợp bằng t.Run(name, ...). Thêm trường hợp chỉ cần thêm một dòng, dễ thấy các trường hợp biên còn thiếu, và chạy riêng được từng case.",
    explanation: [
      "t.Run tạo subtest có tên riêng. Có thể chạy một case với go test -run 'TestParse/empty_input', và output chỉ rõ case nào fail. Kết hợp t.Parallel() trong subtest để chạy song song (từ Go 1.22 không cần sao chép biến vòng lặp nữa).",
      "Dùng t.Helper() trong hàm tiện ích assert để lỗi được báo tại dòng gọi hàm chứ không phải bên trong helper. So sánh struct phức tạp bằng github.com/google/go-cmp/cmp.Diff cho thông báo lỗi dễ đọc.",
      "Đừng ép mọi thứ vào bảng: nếu các case cần setup hay kiểm tra khác nhau nhiều, bảng sẽ đầy field điều kiện (wantErr, skipX, mockY) và khó đọc hơn vài hàm test riêng.",
    ],
    example: String.raw`func TestParseAmount(t *testing.T) {
	tests := []struct {
		name    string
		in      string
		want    int64
		wantErr bool
	}{
		{"integer", "100", 100, false},
		{"empty", "", 0, true},
		{"negative", "-5", 0, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := ParseAmount(tt.in)
			if (err != nil) != tt.wantErr || got != tt.want {
				t.Fatalf("ParseAmount(%q) = %d, %v", tt.in, got, err)
			}
		})
	}
}`,
    followUps: [
      {
        question: "t.Parallel() trong subtest cần chú ý gì?",
        answer: "Subtest song song chạy sau khi hàm test cha return, nên tài nguyên được dọn bằng defer trong hàm cha có thể đã bị dọn. Dùng t.Cleanup thay cho defer, và đảm bảo các case không dùng chung trạng thái có thể sửa.",
      },
      {
        question: "t.Fatal khác t.Error thế nào?",
        answer: "t.Error ghi lỗi và tiếp tục chạy test, t.Fatal ghi lỗi rồi dừng test ngay (gọi runtime.Goexit). t.Fatal chỉ được gọi từ goroutine của test, gọi từ goroutine khác không dừng được test.",
      },
      {
        question: "go-cmp có ưu điểm gì so với reflect.DeepEqual?",
        answer: "cmp.Diff in ra khác biệt chi tiết, dễ đọc khi test thất bại, hỗ trợ tùy chọn bỏ qua field (cmpopts.IgnoreFields), so sánh không theo thứ tự, và không coi nil slice khác slice rỗng nếu được cấu hình.",
      },
    ],
  },
  {
    id: "go-middle-35",
    level: "middle",
    section: "Testing",
    topics: ["testing", "httptest"],
    question: "Test HTTP handler và HTTP client trong Go như thế nào mà không cần server thật?",
    answer: "Dùng net/http/httptest. httptest.NewRecorder kết hợp handler.ServeHTTP(rec, req) để test handler trực tiếp, không mở cổng mạng. httptest.NewServer dựng một server giả trên localhost để test code client, với response tùy ý (lỗi, chậm, body sai định dạng).",
    explanation: [
      "Test handler bằng recorder rất nhanh và kiểm tra được status, header và body. Hãy test qua router hoặc mux thật (gồm cả middleware) để bắt lỗi đăng ký route và thứ tự middleware, chứ không chỉ gọi riêng hàm handler.",
      "httptest.NewServer cho phép mô phỏng các tình huống khó tạo với dịch vụ thật: trả về 503 rồi 200 để test retry, ngủ lâu hơn timeout để test timeout, trả JSON thiếu field. Đây là cách đáng tin để kiểm tra hành vi resilience.",
      "Inject base URL và *http.Client vào code client (không hardcode), để test trỏ được vào server giả. Ngoài ra còn có NewTLSServer để test HTTPS, và server.Client() trả về client đã tin chứng chỉ của server giả.",
    ],
    followUps: [
      {
        question: "Test client với server giả mà không tạo goroutine hay cổng thật được không?",
        answer: "Có: tạo http.Client với Transport tùy chỉnh (implement RoundTripper) trả về response định sẵn. Nhanh và không cần mạng, nhưng không kiểm tra được hành vi mạng thật (timeout kết nối).",
      },
      {
        question: "Test timeout của client bằng httptest thế nào?",
        answer: "Server giả sleep lâu hơn timeout của client (hay chờ một channel không bao giờ được đóng), kiểm tra client trả lỗi timeout trong khoảng thời gian mong đợi. Nhớ đóng server và giải phóng handler đang chờ.",
      },
      {
        question: "Testcontainers có cho Go không?",
        answer: "Có, testcontainers-go chạy PostgreSQL, Kafka, Redis thật trong Docker cho integration test, có module sẵn và chờ container sẵn sàng.",
      },
    ],
  },
  {
    id: "go-middle-37",
    level: "middle",
    section: "Testing",
    topics: ["benchmark", "testing-b", "benchstat"],
    question: "Viết benchmark trong Go thế nào cho kết quả đáng tin: dùng b.Loop hay b.N, ReportAllocs, tách phần khởi tạo, tránh compiler tối ưu mất code, và so sánh kết quả bằng benchstat?",
    answer: "Viết func BenchmarkX(b *testing.B), đặt phần khởi tạo ngoài vòng đo, dùng for b.Loop() (Go 1.24+) thay cho vòng b.N, gọi b.ReportAllocs() để thấy số lần và số byte cấp phát mỗi lần chạy. Chạy nhiều lần (-count=10) trên máy yên tĩnh, rồi so sánh trước và sau bằng benchstat để biết khác biệt có ý nghĩa thống kê hay chỉ là nhiễu.",
    explanation: [
      "b.Loop() tự xử lý hai bẫy kinh điển: phần khởi tạo trước vòng lặp không bị tính vào thời gian, và giá trị trả về trong vòng lặp không bị compiler loại bỏ như code chết. Với vòng b.N cũ, phải tự gọi b.ResetTimer() và gán kết quả vào biến sink cấp package.",
      "Nhiễu là vấn đề lớn: CPU scaling, tiến trình khác, nhiệt độ làm kết quả dao động 5 tới 10%. Chạy -count=10 hay hơn, và để benchstat tính khoảng tin cậy. Khác biệt 3% với p-value cao thì chưa thể kết luận.",
      "Benchmark với dữ liệu đại diện: dữ liệu quá nhỏ nằm gọn trong cache CPU cho kết quả lạc quan. Dùng b.Run với nhiều kích thước đầu vào (10, 1.000, 100.000) để thấy cách thuật toán mở rộng. Sau khi tối ưu, xác nhận bằng profile trên tải thật, vì microbenchmark tốt chưa chắc cải thiện được hệ thống.",
    ],
    example: String.raw`func BenchmarkEncode(b *testing.B) {
	order := sampleOrder()           // khởi tạo, không tính thời gian
	b.ReportAllocs()
	for b.Loop() {
		_, _ = json.Marshal(order)
	}
}

// go test -bench=Encode -count=10 > old.txt
// (sửa code)
// go test -bench=Encode -count=10 > new.txt
// benchstat old.txt new.txt`,
    followUps: [
      {
        question: "b.RunParallel dùng khi nào?",
        answer: "Khi muốn đo hiệu năng dưới truy cập đồng thời (cache dùng chung, pool, map có khóa). Nhiều goroutine cùng chạy thân benchmark, cho thấy tranh chấp mà benchmark tuần tự không thể hiện.",
      },
      {
        question: "Vì sao benchmark trên CI thường không đáng tin?",
        answer: "Máy CI dùng chung, tải và loại CPU thay đổi giữa các lần chạy, nên nhiễu lớn hơn nhiều so với khác biệt cần đo. Muốn theo dõi hồi quy hiệu năng tự động cần máy chuyên dụng ổn định, hay so sánh trước và sau trong cùng một lần chạy.",
      },
      {
        question: "allocs/op giảm có luôn làm chương trình nhanh hơn không?",
        answer: "Thường giúp giảm áp lực GC, nhưng không phải lúc nào cũng nhanh hơn: tái sử dụng buffer có thể thêm chi phí đồng bộ hay giữ bộ nhớ lâu hơn. Đo cả ns/op lẫn hành vi của toàn hệ thống.",
      },
    ],
  },
  {
    id: "go-senior-11",
    level: "senior",
    section: "Testing",
    topics: ["testing", "fuzzing"],
    question: "Fuzzing (go test -fuzz) phù hợp với phần nào của một Go service?",
    answer: "Phù hợp với code xử lý input không tin cậy hoặc có cấu trúc phức tạp: parser, decoder, validator, hàm chuẩn hóa, tính toán biên. Fuzzer tự sinh và đột biến input để tìm panic, vòng lặp treo, hoặc vi phạm bất biến mà test viết tay bỏ sót.",
    explanation: [
      "Fuzz test viết như test thường: func FuzzParse(f *testing.F), thêm seed bằng f.Add(...), rồi f.Fuzz(func(t *testing.T, s string) { ... }). Bên trong, kiểm tra các thuộc tính luôn phải đúng: không panic, Parse(Format(x)) == x (round-trip), kết quả nằm trong giới hạn hợp lệ.",
      "Khi fuzzer tìm ra input gây lỗi, nó lưu vào testdata/fuzz/... và input đó tự động chạy như test hồi quy trong mọi lần go test sau. Hãy commit các file này.",
      "Fuzzing không hợp với logic phụ thuộc DB, mạng, hay trạng thái phức tạp. Chạy fuzz trong CI với giới hạn thời gian (-fuzztime=30s) cho các parser quan trọng, và chạy dài hơn theo lịch định kỳ.",
    ],
    followUps: [
      {
        question: "Fuzz test có chạy trong go test thông thường không?",
        answer: "Có: không có cờ -fuzz thì go test chỉ chạy các seed và các input đã lưu trong testdata/fuzz như test hồi quy. Chỉ với -fuzz=FuzzName mới thật sự sinh input mới.",
      },
      {
        question: "Fuzzing hỗ trợ những kiểu tham số nào?",
        answer: "string, []byte, các kiểu số nguyên và số thực, bool, rune. Với cấu trúc phức tạp, fuzz trên []byte rồi tự tách thành cấu trúc cần thiết bên trong hàm fuzz.",
      },
      {
        question: "Thuộc tính round-trip là gì và vì sao hiệu quả?",
        answer: "Kiểm tra Parse(Format(x)) == x hay Decode(Encode(x)) == x. Không cần biết kết quả đúng cụ thể cho từng input, mà vẫn bắt được rất nhiều lỗi về mã hóa, escape, và trường hợp biên.",
      },
    ],
  },

  // ---------- 7. Hiệu năng & vận hành ----------
  {
    id: "go-middle-15",
    level: "middle",
    section: "Hiệu năng & vận hành",
    topics: ["profiling", "performance", "benchmark"],
    question: "Khi service Go chậm, vì sao không nên tối ưu theo cảm giác? Nên bắt đầu thế nào?",
    answer: "Vì trực giác về bottleneck thường sai. Hãy đo trước: xác định chậm ở đâu (CPU, chờ I/O, lock, GC) bằng pprof hay trace, viết benchmark tái hiện được, tối ưu đúng điểm nóng, rồi đo lại để xác nhận cải thiện.",
    explanation: [
      "Bắt đầu từ góc nhìn cấp hệ thống: latency tăng ở endpoint nào, CPU có cao không, có đang chờ DB hay downstream không (xem trong tracing). Nhiều trường hợp 'Go chậm' hóa ra là thiếu index hay N+1 query, và tối ưu code Go không giúp gì.",
      "Nếu CPU cao thì lấy CPU profile, nếu bộ nhớ hay GC cao thì lấy heap/allocs profile, nếu chờ lock thì xem mutex/block profile. Bật import _ \"net/http/pprof\" trên một cổng nội bộ để lấy profile ngay trên production.",
      "Benchmark (func BenchmarkX(b *testing.B), cùng b.ReportAllocs()) cho số liệu so sánh trước và sau. Chạy nhiều lần và so sánh bằng benchstat để biết khác biệt có ý nghĩa thống kê hay chỉ là nhiễu.",
    ],
    followUps: [
      {
        question: "Viết benchmark tránh compiler loại bỏ phép tính thế nào?",
        answer: "Gán kết quả vào biến cấp package (sink) để compiler không coi là code chết. Từ Go 1.24, b.Loop() xử lý việc này tự động và giữ phần khởi tạo ngoài vòng đo.",
      },
      {
        question: "benchstat dùng để làm gì?",
        answer: "So sánh kết quả của nhiều lần chạy benchmark trước và sau thay đổi (go test -bench -count=10), tính khoảng tin cậy và cho biết khác biệt có ý nghĩa thống kê không, tránh kết luận từ nhiễu.",
      },
      {
        question: "Execution trace (go tool trace) cho thấy gì mà profile không có?",
        answer: "Diễn biến theo thời gian của từng goroutine và processor: khi nào chạy, khi nào chờ (mạng, khóa, GC), GC dừng thế nào, scheduler phân phối ra sao. Hữu ích khi latency cao mà CPU thấp.",
      },
    ],
  },
  {
    id: "go-middle-14",
    level: "middle",
    section: "Hiệu năng & vận hành",
    topics: ["logging", "slog", "observability"],
    question: "Logging có cấu trúc trong Go (log/slog) nên được tổ chức thế nào để có request id và trace id?",
    answer: "Dùng log/slog (Go 1.21+) với JSON handler. Middleware tạo một logger con có sẵn request id và trace id (logger.With(...)) rồi đặt vào context. Các tầng dưới lấy logger từ ctx, hoặc dùng một handler tự đọc trace id từ ctx, để mọi dòng log đều có id.",
    explanation: [
      "Log có cấu trúc (key-value) cho phép lọc và tổng hợp: request_id = abc, status = 500, duration_ms > 1000. Dùng slog.Info(\"order created\", \"order_id\", id) thay vì fmt.Sprintf ghép thông tin vào chuỗi message.",
      "Hai cách gắn id: (1) lưu *slog.Logger đã With(...) vào context. (2) Viết slog.Handler bọc ngoài, trong Handle(ctx, record) đọc trace id từ ctx (OpenTelemetry) rồi thêm vào record, và gọi log bằng slog.InfoContext(ctx, ...). Cách thứ hai không cần truyền logger đi khắp nơi.",
      "Không log dữ liệu nhạy cảm. Triển khai LogValuer trên các kiểu như Token hay Password để chúng tự che giá trị. Log ở mức phù hợp và dùng sampling nếu lưu lượng log quá lớn.",
    ],
    followUps: [
      {
        question: "LogValuer giúp che dữ liệu nhạy cảm thế nào?",
        answer: "Kiểu Token implement LogValue() slog.Value trả về giá trị đã che (\"***\"). Mọi chỗ log một Token đều tự động được che, không phụ thuộc vào việc người viết code nhớ.",
      },
      {
        question: "slog.Handler tùy chỉnh dùng để làm gì?",
        answer: "Bọc handler JSON chuẩn để thêm trace id từ context vào mỗi bản ghi, lọc hay lấy mẫu log, đổi tên field theo chuẩn của hệ thống log, hay gửi tới nhiều đích.",
      },
      {
        question: "Log level có đổi được lúc runtime không?",
        answer: "Có: dùng slog.LevelVar làm Level của HandlerOptions, rồi đổi giá trị qua endpoint quản trị hay tín hiệu, để bật DEBUG tạm thời khi điều tra mà không cần restart.",
      },
    ],
  },
  {
    id: "go-senior-22",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["profiling", "cpu", "pprof"],
    question: "CPU profile của pprof trả lời được câu hỏi gì, và đọc nó thế nào?",
    answer: "Nó cho biết thời gian CPU được tiêu tốn ở những hàm nào, cả flat (tự thân hàm) lẫn cumulative (gồm các hàm nó gọi), bằng cách lấy mẫu stack khoảng 100 lần mỗi giây. Đọc bằng go tool pprof với lệnh top, list, hoặc xem flame graph (-http).",
    explanation: [
      "Lấy profile: curl host/debug/pprof/profile?seconds=30 > cpu.out, rồi chạy go tool pprof -http=:0 cpu.out. Flame graph: chiều rộng là tỉ lệ thời gian, nên tìm các khối rộng ở phía trên. Các thủ phạm hay gặp: encoding/json, regexp, cấp phát quá nhiều (mallocgc), nối chuỗi, log quá nhiều.",
      "CPU profile chỉ thấy thời gian đang chạy trên CPU. Goroutine chờ I/O, chờ lock, hay ngủ không xuất hiện. Nếu latency cao mà CPU thấp thì cần block/mutex profile, execution trace (go tool trace), hoặc distributed tracing.",
      "Profile-guided optimization (PGO, Go 1.21+): đặt file default.pgo (CPU profile lấy từ production) vào thư mục package main, compiler sẽ inline và tối ưu theo đường code nóng thực tế. Thường cải thiện 2–14% CPU mà không phải sửa code.",
    ],
    followUps: [
      {
        question: "Lấy profile từ production an toàn thế nào?",
        answer: "Mở net/http/pprof trên một cổng nội bộ riêng, không qua ingress công khai. CPU profile 30 giây có chi phí vừa phải. Continuous profiling (Pyroscope, Parca, Google Cloud Profiler) lấy mẫu liên tục với chi phí thấp để so sánh theo thời gian.",
      },
      {
        question: "Flat và cum trong pprof top khác nhau thế nào?",
        answer: "Flat là thời gian trong chính hàm đó (không tính hàm nó gọi), cum là tổng thời gian kể cả các hàm được gọi. Hàm flat cao là nơi trực tiếp tốn CPU, hàm cum cao là điểm vào của nhánh tốn CPU.",
      },
      {
        question: "PGO cần lấy profile thế nào cho đúng?",
        answer: "Lấy CPU profile từ production với tải đại diện, gộp nhiều profile nếu tải biến động, đặt thành default.pgo trong package main, và cập nhật định kỳ. Profile cũ vẫn có ích, nhưng hiệu quả giảm khi code thay đổi nhiều.",
      },
    ],
  },
  {
    id: "go-senior-12",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["profiling", "contention", "mutex"],
    question: "Mutex profile và block profile dùng để trả lời câu hỏi gì?",
    answer: "Mutex profile cho thấy goroutine chờ lock bao lâu và lock nào đang bị tranh chấp, quy về chỗ giữ lock. Block profile cho thấy goroutine bị chặn bao lâu ở các thao tác đồng bộ hóa (channel, select, Mutex, WaitGroup, Cond). Cả hai phải bật thủ công vì có chi phí.",
    explanation: [
      "Bật bằng runtime.SetMutexProfileFraction(n) và runtime.SetBlockProfileRate(rate). Đặt tỉ lệ lấy mẫu vừa phải trên production (ví dụ fraction 100) để chi phí thấp. Xem qua /debug/pprof/mutex và /debug/pprof/block.",
      "Tình huống điển hình: CPU chỉ 30% nhưng throughput không tăng khi thêm tải. Mutex profile chỉ ra một sync.Mutex quanh cache toàn cục mà mọi request đều khóa. Cách sửa có thể là RWMutex, sharding theo key, giữ lock ngắn hơn (đưa I/O ra ngoài lock), hoặc dùng cấu trúc copy-on-write.",
      "Block profile hữu ích để tìm channel đang làm nghẽn pipeline (một stage chậm làm stage trước bị chặn khi gửi). Kết hợp với execution trace để thấy diễn biến theo thời gian của từng goroutine.",
    ],
    followUps: [
      {
        question: "Vì sao không bật mutex profile với tỉ lệ 1 trên production?",
        answer: "Ghi nhận mọi sự kiện tranh chấp tốn chi phí đáng kể. Lấy mẫu (runtime.SetMutexProfileFraction(100), tức khoảng 1 trên 100 sự kiện) đủ để thấy điểm nóng với chi phí thấp.",
      },
      {
        question: "Giảm tranh chấp trên một mutex nóng có những cách nào?",
        answer: "Giữ khóa ngắn hơn (đưa I/O và tính toán ra ngoài), chia nhỏ (sharding theo key), dùng RWMutex nếu đọc nhiều, chuyển sang atomic hay copy-on-write, hoặc thiết kế lại để mỗi goroutine có dữ liệu riêng rồi gộp sau.",
      },
      {
        question: "Block profile có tính cả chờ I/O mạng không?",
        answer: "Không. Block profile ghi nhận chặn trên các primitive đồng bộ (channel, mutex, select, WaitGroup, Cond). Chờ mạng được xử lý qua netpoller và không xuất hiện ở đây. Dùng execution trace hay tracing phân tán cho I/O.",
      },
    ],
  },
  {
    id: "go-senior-04",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["memory", "slice", "retention"],
    question: "Vì sao giữ một slice nhỏ cắt ra từ buffer lớn có thể gây giữ bộ nhớ (memory retention)?",
    answer: "Slice con trỏ vào cùng mảng nền với buffer lớn. Chừng nào slice con 10 byte còn sống, GC không thể thu hồi cả mảng 10MB phía sau. Hãy sao chép phần cần giữ sang slice mới (bytes.Clone, strings.Clone) trước khi lưu lâu dài.",
    explanation: [
      "Ví dụ: đọc file 10MB vào []byte, trích ra một ID 16 byte bằng data[100:116], rồi lưu vào map cache. Mỗi phần tử cache giữ 10MB. Heap profile cho thấy bộ nhớ thuộc về chỗ đọc file, gây khó hiểu khi điều tra.",
      "Chuyện tương tự xảy ra với string: s[a:b] dùng chung bộ nhớ với chuỗi gốc. Từ Go 1.20 có strings.Clone để tạo bản sao độc lập. Chuyển []byte sang string bằng string(b) thì tự sao chép.",
      "Cùng họ với lỗi này: slice của con trỏ khi 'xóa' phần tử bằng s = s[:len(s)-1] vẫn giữ con trỏ trong mảng nền. Hãy gán s[len(s)-1] = nil trước khi cắt, hoặc dùng slices.Delete (từ Go 1.22 nó tự zero các phần tử bị loại bỏ).",
    ],
    example: String.raw`func extractID(data []byte) []byte {
	return bytes.Clone(data[100:116]) // không giữ cả buffer
}`,
    followUps: [
      {
        question: "strings.Clone khác string(b) thế nào?",
        answer: "string(b) luôn sao chép từ []byte. strings.Clone(s) tạo bản sao độc lập của một chuỗi, cần thiết khi s là chuỗi con của một chuỗi rất lớn mà bạn muốn giữ lâu dài mà không giữ cả chuỗi gốc.",
      },
      {
        question: "unique.Make (Go 1.23) giúp gì về bộ nhớ?",
        answer: "Intern giá trị: các chuỗi giống nhau dùng chung một bản trong bộ nhớ và so sánh bằng con trỏ. Hữu ích khi có hàng triệu chuỗi lặp lại (tên host, mã quốc gia trong dữ liệu đã parse).",
      },
      {
        question: "Heap profile inuse và alloc khác nhau thế nào?",
        answer: "inuse_space cho thấy bộ nhớ đang được giữ (tìm rò rỉ, retention). alloc_space cho thấy tổng đã cấp phát từ đầu (tìm hot spot cấp phát làm GC bận). Hai loại trả lời hai câu hỏi khác nhau.",
      },
    ],
  },
  {
    id: "go-senior-25",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["gc", "gogc", "gomemlimit"],
    question: "GOGC và GOMEMLIMIT điều khiển garbage collector thế nào? Cấu hình gì khi chạy trong container?",
    answer: "GOGC (mặc định 100) cho GC chạy khi heap tăng 100% so với live heap sau lần GC trước, đánh đổi giữa CPU và bộ nhớ. GOMEMLIMIT (Go 1.19+) đặt giới hạn mềm cho tổng bộ nhớ của runtime, và GC chạy dày hơn khi tới gần giới hạn. Trong container, đặt GOMEMLIMIT khoảng 80–90% memory limit.",
    explanation: [
      "Không có GOMEMLIMIT, một service có live heap 600MB cùng GOGC=100 có thể dùng tới khoảng 1,2GB trước lần GC kế tiếp. Với limit 1GB thì bị OOMKilled dù thực ra GC thu hồi được. GOMEMLIMIT cho runtime biết ranh giới đó.",
      "Kết hợp GOGC=off với GOMEMLIMIT nghĩa là GC chỉ chạy khi gần chạm limit. Throughput tối đa cho service có live heap ổn định, nhưng nếu live heap thực sự vượt limit thì GC chạy liên tục (death spiral). Runtime có cơ chế giới hạn khoảng 50% CPU cho GC để giảm thiểu, nhưng vẫn cần cảnh báo.",
      "Trước khi chỉnh GC, hãy giảm cấp phát (xem allocs profile). Ít object thì GC ít việc hơn, hiệu quả hơn mọi tham số. Theo dõi go_gc_duration_seconds và go_memstats để đánh giá thay đổi.",
    ],
    followUps: [
      {
        question: "Death spiral của GC khi dùng GOMEMLIMIT là gì?",
        answer: "Khi live heap thực sự gần hoặc vượt giới hạn, GC chạy liên tục mà không giải phóng được bao nhiêu, CPU dành hết cho GC và ứng dụng gần như dừng. Runtime giới hạn GC ở khoảng 50% CPU để giảm thiểu, nhưng vẫn cần cảnh báo khi live heap tiến gần giới hạn.",
      },
      {
        question: "GOGC=off kết hợp GOMEMLIMIT phù hợp khi nào?",
        answer: "Khi live heap ổn định, biết rõ và thấp hơn nhiều so với giới hạn, như service xử lý request độc lập. GC chỉ chạy khi gần chạm giới hạn, tối đa throughput. Không hợp với ứng dụng có live heap tăng hay khó dự đoán.",
      },
      {
        question: "Theo dõi hoạt động GC bằng chỉ số nào?",
        answer: "GODEBUG=gctrace=1 cho log mỗi chu kỳ GC. Metric runtime/metrics (go_gc_duration_seconds, tỉ lệ CPU cho GC, heap mục tiêu và heap đang dùng). Tỉ lệ CPU cho GC vượt khoảng 10% là đáng điều tra.",
      },
    ],
  },
  {
    id: "go-senior-18",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["memory", "sync-pool", "allocation"],
    question: "sync.Pool nên được dùng với điều kiện gì?",
    answer: "Khi profile cho thấy có rất nhiều cấp phát ngắn hạn của cùng một loại object tốn kém (buffer, encoder) trên hot path. Object lấy ra phải được reset trước khi dùng, không được giữ lại sau khi trả về pool, và chương trình phải đúng ngay cả khi pool luôn trả về object mới.",
    explanation: [
      "Pool có thể bị GC xóa bất kỳ lúc nào (qua hai chu kỳ GC). Nó là cache để giảm áp lực GC, không phải nơi lưu trữ. Không dùng pool cho kết nối mạng hay tài nguyên cần đóng, vì chúng có thể bị bỏ rơi mà không được Close.",
      "Bẫy: trả về pool những buffer đã phình rất lớn (một request 50MB), khiến pool giữ các buffer khổng lồ mãi. Hãy bỏ qua, không Put, những buffer vượt một ngưỡng kích thước. Quên Reset thì lộ dữ liệu của request trước sang request sau.",
      "Đo trước và sau bằng benchmark có ReportAllocs và heap profile. Với object nhỏ và rẻ, chi phí của Get và Put cùng sự phức tạp thêm vào thường không đáng. Escape analysis của compiler đôi khi đã đặt chúng lên stack.",
    ],
    example: String.raw`var bufPool = sync.Pool{New: func() any { return new(bytes.Buffer) }}

func render(v any) ([]byte, error) {
	buf := bufPool.Get().(*bytes.Buffer)
	buf.Reset()
	defer func() {
		if buf.Cap() <= 64<<10 {
			bufPool.Put(buf)
		}
	}()
	if err := json.NewEncoder(buf).Encode(v); err != nil {
		return nil, err
	}
	return bytes.Clone(buf.Bytes()), nil
}`,
    followUps: [
      {
        question: "Vì sao không dùng sync.Pool cho connection hay file?",
        answer: "Pool có thể bị GC xóa bất kỳ lúc nào mà không có hook để đóng resource, dẫn tới rò rỉ kết nối hay file descriptor. Resource cần đóng phải có pool riêng có vòng đời rõ ràng (như pool của database/sql).",
      },
      {
        question: "Quên Reset object lấy từ sync.Pool gây hậu quả gì?",
        answer: "Dữ liệu của lần dùng trước còn lại, có thể lộ dữ liệu của request trước sang response của request sau, là lỗ hổng bảo mật. Luôn Reset ngay sau khi Get.",
      },
      {
        question: "sync.Pool có lợi gì khi tốc độ cấp phát thấp?",
        answer: "Gần như không: chi phí Get, Put và sự phức tạp thêm vào không đáng. Pool chỉ có giá trị khi profile cho thấy rất nhiều cấp phát cùng loại object tốn kém trên hot path.",
      },
    ],
  },
  {
    id: "go-senior-26",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["escape-analysis", "allocation", "performance"],
    question: "Escape analysis là gì? Làm sao biết và giảm việc biến bị cấp phát lên heap?",
    answer: "Compiler phân tích xem một biến có sống lâu hơn hàm tạo ra nó hay không (bị trả về con trỏ, lưu vào nơi sống lâu, gán vào interface, bắt bởi closure chạy sau). Nếu có, biến 'escape' và phải cấp phát trên heap, nếu không thì nằm trên stack, rất rẻ. Xem quyết định của compiler bằng go build -gcflags=-m.",
    explanation: [
      "Nguyên nhân escape thường gặp: trả về &T{} (thường là chấp nhận được), truyền giá trị vào tham số any hay interface (fmt.Println(x) làm x escape), slice có kích thước không biết lúc biên dịch, closure bắt biến rồi chạy trong goroutine.",
      "Kỹ thuật giảm cấp phát trên hot path: cho caller truyền buffer vào (kiểu io.Reader.Read(p []byte)), dùng strconv.AppendInt thay cho fmt.Sprintf, tạo slice với capacity trước, tránh chuyển đổi []byte và string qua lại không cần thiết.",
      "Đừng tối ưu escape ở mọi nơi. Cấp phát heap trong Go khá rẻ. Chỉ làm khi allocs profile chỉ ra điểm nóng, và đánh giá bằng benchmark. Code dễ đọc quan trọng hơn vài nano giây ở đường code nguội.",
    ],
    followUps: [
      {
        question: "Đọc kết quả go build -gcflags=-m thế nào?",
        answer: "Dòng 'escapes to heap' cho biết biến bị cấp phát trên heap và thường kèm lý do, 'does not escape' là nằm trên stack, 'inlining call to' cho biết hàm được inline. Dùng -m=2 để có giải thích chi tiết hơn.",
      },
      {
        question: "Vì sao fmt.Sprintf trên hot path tốn kém?",
        answer: "Tham số được đưa vào interface (thường cấp phát), phải phân tích chuỗi định dạng ở runtime, và tạo chuỗi mới. strconv.AppendInt hay strings.Builder có capacity sẵn nhanh hơn nhiều cho trường hợp đơn giản.",
      },
      {
        question: "Inlining ảnh hưởng gì tới escape analysis?",
        answer: "Khi hàm được inline vào caller, compiler phân tích được trong ngữ cảnh rộng hơn, nên object trả về từ hàm đó có thể không còn escape. Giữ hàm nhỏ và đơn giản giúp compiler inline nhiều hơn.",
      },
    ],
  },
  {
    id: "go-senior-09",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["observability", "metrics", "red"],
    question: "Bộ metric RED cho HTTP service là gì và nên đo như thế nào?",
    answer: "RED gồm Rate (số request mỗi giây), Errors (số request lỗi hoặc tỉ lệ lỗi), và Duration (phân phối latency dưới dạng histogram để tính p50, p95, p99). Đo theo từng route (dùng route template, không dùng path thô), method, và nhóm status code.",
    explanation: [
      "RED trả lời câu hỏi từ góc nhìn người dùng: service có đang phục vụ tốt không? Đây là cơ sở cho SLO và cảnh báo. Bổ sung USE (Utilization, Saturation, Errors) cho tài nguyên như CPU, connection pool, queue để trả lời câu hỏi vì sao.",
      "Dùng histogram chứ không dùng trung bình. Trung bình 50ms có thể che giấu 1% request mất 5 giây. Chọn bucket bao quanh SLO (ví dụ 50, 100, 250, 500ms, 1s, 2.5s), hoặc dùng native/exponential histogram nếu hệ thống hỗ trợ.",
      "Nhãn route phải là template /users/{id} chứ không phải /users/123, nếu không số time series bùng nổ. Phân loại lỗi rõ ràng: 5xx là lỗi của server, 4xx thường không tính vào error budget, còn client hủy (499) nên đo riêng.",
    ],
    followUps: [
      {
        question: "Chọn bucket histogram thế nào?",
        answer: "Bao quanh SLO và phân phối thực tế (ví dụ 5, 10, 25, 50, 100, 250, 500 ms, 1 s, 2,5 s, 5 s). Quá ít bucket thì phân vị thiếu chính xác, quá nhiều thì tốn time series. Native histogram của Prometheus tự điều chỉnh bucket.",
      },
      {
        question: "Phương pháp USE bổ sung gì cho RED?",
        answer: "RED nhìn từ góc người dùng (request có ổn không). USE (Utilization, Saturation, Errors) nhìn từ góc tài nguyên (CPU, connection pool, hàng đợi, đĩa) để trả lời vì sao request chậm hay lỗi.",
      },
      {
        question: "Đo latency ở server có đủ không?",
        answer: "Không đủ: thiếu thời gian chờ trong hàng đợi của load balancer, thời gian mạng, và request bị từ chối trước khi tới handler. Đo thêm ở load balancer hay client (synthetic monitoring) để thấy trải nghiệm thật.",
      },
    ],
  },
  {
    id: "go-senior-20",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["observability", "metrics", "cardinality"],
    question: "Vì sao không được dùng user id, order id hay URL đầy đủ làm label của metric?",
    answer: "Mỗi tổ hợp giá trị label là một time series riêng. Label có hàng triệu giá trị (high cardinality) làm số series bùng nổ, khiến bộ nhớ của Prometheus và chi phí lưu trữ tăng vọt, query chậm, và có thể làm sập hệ thống giám sát.",
    explanation: [
      "Ví dụ: 5 route × 4 status × 1 triệu user = 20 triệu series, trong khi cả hệ thống monitoring được tính toán cho vài trăm nghìn. Client library trong service cũng giữ mọi series trong bộ nhớ, nên chính service cũng bị rò rỉ bộ nhớ theo.",
      "Dữ liệu theo từng thực thể (request này của user nào, chậm bao lâu) thuộc về log hoặc trace, nơi được thiết kế cho cardinality cao. Metric chỉ dùng cho tổng hợp với label có tập giá trị nhỏ và biết trước: route, method, status class, region, tenant tier.",
      "Exemplar cho phép gắn trace id mẫu vào một bucket của histogram. Từ một đỉnh latency trên dashboard có thể nhảy thẳng tới một trace cụ thể, mà không phải đưa id vào label.",
    ],
    followUps: [
      {
        question: "Phát hiện metric có cardinality cao thế nào?",
        answer: "Prometheus có trang TSDB status liệt kê metric và label có nhiều series nhất. Truy vấn count by (__name__) ({__name__=~\".+\"}) cho thấy metric nào lớn. Đặt giới hạn số series cho mỗi target (sample_limit) để chặn sự cố.",
      },
      {
        question: "Label status code nên lưu từng mã hay theo nhóm?",
        answer: "Từng mã (200, 404, 500) có số giá trị nhỏ và hữu ích, chấp nhận được. Gộp thành 2xx, 4xx, 5xx nếu cần giảm số series. Tuyệt đối không đưa thông điệp lỗi tự do vào label.",
      },
      {
        question: "Exemplar hoạt động thế nào?",
        answer: "Kèm theo mẫu của histogram một trace id cụ thể. Trên dashboard, từ một điểm latency cao có thể nhảy thẳng sang trace tương ứng trong Tempo hay Jaeger, mà không cần đưa trace id vào label.",
      },
    ],
  },
  {
    id: "go-senior-02",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["graceful-shutdown", "signals", "kubernetes"],
    question: "Thiết kế graceful shutdown cho một Go service (HTTP server cùng worker nền) gồm những gì?",
    answer: "Bắt SIGTERM bằng signal.NotifyContext. Đánh dấu readiness thành không sẵn sàng để load balancer ngừng gửi traffic mới. Gọi server.Shutdown(ctx) để chờ các request đang chạy xong. Hủy context của worker và chờ chúng hoàn tất việc dở dang. Đóng các tài nguyên (DB, producer) cuối cùng. Toàn bộ quá trình nằm trong một deadline.",
    explanation: [
      "Kubernetes gửi SIGTERM rồi chờ terminationGracePeriodSeconds (mặc định 30s) trước khi gửi SIGKILL. Việc gỡ pod khỏi endpoint diễn ra song song và có độ trễ. Vì vậy nên chờ vài giây sau khi fail readiness (hoặc dùng preStop hook) trước khi đóng listener, để không mất các request đang trên đường tới.",
      "http.Server.Shutdown đóng listener, đóng các kết nối idle, rồi chờ các request đang xử lý. Nó không hủy context của request. Request chạy lâu cần có timeout riêng, hoặc dùng BaseContext để hủy chúng khi shutdown. Kết nối hijack như WebSocket phải tự xử lý qua RegisterOnShutdown.",
      "Worker nền: dừng nhận việc mới (ngừng poll queue), hoàn tất hoặc nhả các job đang làm (không ack để chúng được giao lại), rồi báo xong qua WaitGroup hoặc errgroup. Đóng tài nguyên theo thứ tự ngược với lúc khởi tạo, và log từng bước để biết shutdown bị kẹt ở đâu.",
    ],
    example: String.raw`ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, os.Interrupt)
defer stop()

go func() { _ = srv.ListenAndServe() }()
<-ctx.Done()

ready.Store(false)
time.Sleep(5 * time.Second) // chờ LB gỡ endpoint

shutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
defer cancel()
_ = srv.Shutdown(shutdownCtx)
workers.Wait()
db.Close()`,
    followUps: [
      {
        question: "BaseContext của http.Server dùng để làm gì khi shutdown?",
        answer: "BaseContext trả về context gốc cho mọi request. Nếu dùng một context bị hủy khi bắt đầu shutdown, các handler chạy lâu nhận được tín hiệu hủy và dừng sớm, thay vì chờ hết thời gian shutdown.",
      },
      {
        question: "Vì sao cần chờ vài giây sau khi fail readiness trước khi đóng listener?",
        answer: "Việc gỡ pod khỏi endpoint lan truyền tới kube-proxy, ingress và load balancer mất thời gian. Đóng listener ngay thì request vẫn đang được định tuyến tới pod sẽ bị lỗi. Kubernetes 1.30 trở lên có preStop sleep làm việc này mà không cần code.",
      },
      {
        question: "Consumer Kafka nên làm gì khi nhận SIGTERM?",
        answer: "Ngừng poll, hoàn tất message đang xử lý (trong giới hạn thời gian), commit offset đã xử lý xong, rồi đóng consumer để rời group một cách lịch sự, giúp rebalance nhanh hơn.",
      },
    ],
  },
  {
    id: "go-senior-17",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["kubernetes", "health-check", "readiness", "liveness"],
    question: "Readiness probe và liveness probe khác nhau thế nào? Lỗi cấu hình nào gây sự cố dây chuyền?",
    answer: "Readiness trả lời câu hỏi 'có nên nhận traffic không'. Fail thì pod bị gỡ khỏi load balancer nhưng không bị restart. Liveness trả lời 'process có bị treo không cứu được không'. Fail thì container bị restart. Lỗi nguy hiểm nhất là cho liveness kiểm tra dependency như DB.",
    explanation: [
      "Nếu liveness gọi tới DB, khi DB chậm thoáng qua, mọi pod cùng fail liveness và bị restart đồng loạt. Lúc khởi động lại, chúng cùng mở kết nối mới tới DB vốn đang yếu, làm sự cố tệ hơn. Liveness chỉ nên kiểm tra chính process (có phản hồi được không, event loop có kẹt không).",
      "Readiness có thể kiểm tra các điều kiện cần để phục vụ: đã load xong cấu hình và cache, đã kết nối được dependency bắt buộc. Nhưng cũng phải cẩn thận: nếu mọi pod cùng not-ready vì một dependency phụ, toàn bộ service biến mất, trong khi đáng lẽ vẫn có thể phục vụ ở chế độ giảm chức năng.",
      "startupProbe dùng cho ứng dụng khởi động chậm, để liveness không giết pod khi nó chưa khởi động xong. Đặt timeout và ngưỡng fail hợp lý. Endpoint probe phải rẻ và nhanh, không chạy query nặng.",
    ],
    followUps: [
      {
        question: "startupProbe khác tăng initialDelaySeconds thế nào?",
        answer: "startupProbe tạm hoãn liveness và readiness cho tới khi ứng dụng khởi động xong, với ngưỡng riêng đủ dài. Sau đó liveness dùng cấu hình chặt bình thường. initialDelaySeconds dài thì làm chậm việc phát hiện lỗi ở mọi lần khởi động.",
      },
      {
        question: "Readiness có nên kiểm tra database không?",
        answer: "Có thể với dependency bắt buộc không có thì không phục vụ được gì, nhưng phải cẩn thận: DB chậm thoáng qua làm mọi pod cùng not-ready và service biến mất hoàn toàn. Nhiều đội chọn readiness chỉ phản ánh trạng thái của chính pod, xử lý lỗi dependency bằng lỗi của từng request.",
      },
      {
        question: "Liveness probe nên kiểm tra gì trong một service Go?",
        answer: "Process còn phản hồi HTTP được không, và tùy chọn một kiểm tra rẻ về deadlock (vòng lặp xử lý chính còn tiến triển). Không gọi tới DB hay service khác.",
      },
    ],
  },
  {
    id: "go-senior-14",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["configuration", "hot-reload", "atomic"],
    question: "Reload cấu hình lúc runtime (không restart) cần tránh những lỗi gì?",
    answer: "Tránh đọc ghi cấu hình không đồng bộ (data race), áp dụng cấu hình chưa validate hay chỉ hợp lệ một phần, các thành phần dùng lẫn lộn bản cũ và bản mới, và thay đổi những giá trị không thể đổi khi đang chạy (như cổng listen hay kích thước pool đã khởi tạo).",
    explanation: [
      "Mẫu an toàn: parse và validate toàn bộ cấu hình mới thành một struct bất biến, rồi hoán đổi nguyên tử bằng atomic.Pointer[Config].Store(newCfg). Nơi sử dụng gọi Load() một lần ở đầu mỗi request, để toàn bộ request dùng một phiên bản nhất quán.",
      "Nếu cấu hình mới không hợp lệ thì giữ nguyên bản cũ, log lỗi, và tăng metric config_reload_failures. Không bao giờ để service rơi vào trạng thái không có cấu hình. Expose phiên bản hoặc hash của cấu hình đang dùng qua metric hay endpoint để kiểm tra mọi instance đã đồng bộ.",
      "Đặt câu hỏi: có thật cần hot reload không? Với Kubernetes, rolling restart khi ConfigMap thay đổi thường đơn giản và an toàn hơn. Hot reload phù hợp với feature flag, rate limit, routing rule, tức những thứ cần đổi nhanh và thường xuyên.",
    ],
    followUps: [
      {
        question: "Dùng atomic.Pointer[Config] thế nào để reload an toàn?",
        answer: "Parse và validate cấu hình mới thành struct bất biến, rồi Store vào atomic.Pointer. Code xử lý request gọi Load() một lần ở đầu và dùng con trỏ đó suốt request, nên một request không bao giờ thấy hai phiên bản lẫn lộn.",
      },
      {
        question: "Thành phần đã khởi tạo theo cấu hình cũ (pool, client) xử lý thế nào khi cấu hình đổi?",
        answer: "Tạo thành phần mới theo cấu hình mới, hoán đổi nguyên tử, rồi đóng thành phần cũ sau khi các request đang dùng nó hoàn tất. Những thứ không đổi được lúc runtime (cổng listen) thì bỏ qua và ghi cảnh báo.",
      },
      {
        question: "Theo dõi phiên bản cấu hình đang chạy thế nào?",
        answer: "Xuất metric hay endpoint chứa hash của cấu hình hiện tại và thời điểm nạp. So sánh giữa các instance để phát hiện instance nào chưa nạp thành công.",
      },
    ],
  },
  {
    id: "go-senior-15",
    level: "senior",
    section: "Hiệu năng & vận hành",
    topics: ["incident-response", "goroutine", "pprof"],
    question: "Trong một incident mà số goroutine tăng liên tục, bạn kiểm tra những gì?",
    answer: "Lấy goroutine profile (/debug/pprof/goroutine?debug=1 hoặc debug=2) để thấy goroutine đang kẹt ở dòng code nào và đã chờ bao lâu. Nhóm theo stack để tìm điểm tích tụ. Đối chiếu với thời điểm bắt đầu tăng: deploy mới, dependency chậm, hay traffic đột biến.",
    explanation: [
      "debug=1 gộp các goroutine có cùng stack và hiện số lượng, nên dễ thấy '15.000 goroutine ở chan send trong fetchPrice'. debug=2 hiện chi tiết từng goroutine cùng thời gian chờ ([chan send, 47 minutes]). Lấy hai profile cách nhau vài phút để xem cái gì đang tăng.",
      "Các điểm kẹt điển hình: chan send hoặc receive không có ctx (leak), net/http persistConn (body không được đóng, hoặc downstream treo mà không có timeout), sync.Mutex.Lock (contention hoặc deadlock), database/sql chờ connection (pool cạn).",
      "Giảm thiểu ngay: nếu do downstream chậm thì bật circuit breaker hoặc giảm timeout, rollback deploy gây leak, và restart có kiểm soát để mua thời gian (sau khi đã lưu profile làm bằng chứng). Sau đó thêm cảnh báo trên go_goroutines và test goleak để phát hiện sớm.",
    ],
    followUps: [
      {
        question: "Lấy goroutine dump khi không có endpoint pprof thế nào?",
        answer: "Gửi SIGQUIT cho process: Go in stack của mọi goroutine ra stderr rồi thoát (chỉ làm khi chấp nhận process dừng). Tốt hơn là luôn bật pprof trên cổng nội bộ từ trước.",
      },
      {
        question: "Số goroutine tăng liên tục nhưng bộ nhớ ổn định, có đáng lo không?",
        answer: "Có, goroutine đang tích tụ và cuối cùng sẽ làm tăng bộ nhớ và độ trễ của scheduler. Thường là goroutine kẹt chờ I/O hay channel. Lấy profile và tìm nguồn trước khi nó gây sự cố.",
      },
      {
        question: "Cảnh báo về goroutine nên đặt theo ngưỡng tuyệt đối hay theo xu hướng?",
        answer: "Theo xu hướng phù hợp hơn: số goroutine tăng liên tục trong nhiều giờ dù tải không đổi. Ngưỡng tuyệt đối khó đặt vì số goroutine bình thường tăng theo tải.",
      },
    ],
  },
]);
