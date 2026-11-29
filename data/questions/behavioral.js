// Behavioral — thứ tự: phương pháp & giới thiệu → làm việc nhóm → sự cố & áp lực → ra quyết định kỹ thuật → lãnh đạo → lương & hỏi ngược.
// Trường example chứa câu trả lời mẫu: hãy thay bằng câu chuyện thật của bạn, đừng học thuộc.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Phương pháp & giới thiệu ----------
  {
    id: "behavioral-middle-01",
    level: "middle",
    section: "Phương pháp & giới thiệu",
    topics: ["star", "preparation"],
    question: "Phương pháp STAR là gì và nên chuẩn bị cho vòng phỏng vấn hành vi (behavioral) như thế nào?",
    answer: "STAR là Situation (bối cảnh), Task (nhiệm vụ hay vấn đề của bạn), Action (bạn đã làm gì, cụ thể), Result (kết quả đo được và bài học). Hãy chuẩn bị sẵn 6–8 câu chuyện thật, mỗi câu chuyện dùng được cho nhiều câu hỏi: sự cố production, bất đồng kỹ thuật, dự án tự hào, sai lầm, deadline gấp, giúp đỡ người khác.",
    explanation: [
      "Người phỏng vấn dùng hành vi trong quá khứ để dự đoán hành vi tương lai. Họ chấm điểm trên các tiêu chí như ownership, giao tiếp, xử lý xung đột, ra quyết định, học hỏi. Câu trả lời chung chung kiểu 'tôi thường làm việc nhóm tốt' gần như không được điểm. Một câu chuyện cụ thể có số liệu thì có.",
      "Phân bổ thời gian: S và T ngắn (khoảng 20%), A chiếm phần lớn (60%) với 'tôi' chứ không phải 'chúng tôi', vì họ đánh giá bạn chứ không phải team. R có số liệu (giảm latency 40%, sự cố giảm từ 5 xuống 1 lần mỗi tháng) và một bài học. Mỗi câu chuyện khoảng 2–3 phút, rồi để người phỏng vấn hỏi sâu.",
      "Lỗi hay gặp: kể quá dài phần bối cảnh, không nói rõ vai trò của mình, kết thúc không có kết quả, bịa chuyện (bị lộ khi bị hỏi sâu vài lớp), hoặc chỉ có toàn chuyện thành công. Hãy luyện nói thành tiếng và ghi âm. Nếu phỏng vấn bằng tiếng Anh, chuẩn bị bằng tiếng Anh ngay từ đầu.",
    ],
    example: String.raw`S: Service thanh toán thường xuyên timeout giờ cao điểm (p99 = 4s).
T: Tôi được giao tìm nguyên nhân và đưa p99 về dưới 800ms trong 2 tuần.
A: Tôi thêm tracing, phát hiện N+1 query và transaction giữ lock khi gọi cổng thanh toán; tôi tách lời gọi ra khỏi transaction, thêm index và batch query, rồi rollout dần bằng feature flag.
R: p99 còn 600ms, timeout giảm 95%; tôi viết lại checklist review cho các PR có transaction.`,
    followUps: [
      {
        question: "Người phỏng vấn hỏi 'phần nào là bạn làm, phần nào là team làm?' thì trả lời sao?",
        answer: "Nói rõ ràng và trung thực: 'Team gồm 4 người, em chịu trách nhiệm phần X và dẫn dắt quyết định Y, anh A làm phần Z'. Người phỏng vấn đánh giá cao sự rõ ràng này hơn là nhận hết công về mình, và câu trả lời mơ hồ sẽ bị hỏi tiếp tới khi lộ.",
      },
      {
        question: "Không có câu chuyện nào 'hoành tráng' thì sao?",
        answer: "Không cần sự cố lớn hay dự án triệu người dùng. Câu chuyện nhỏ nhưng có vấn đề rõ, hành động cụ thể của bạn và kết quả đo được (giảm thời gian build từ 20 xuống 5 phút) vẫn rất tốt. Quan trọng là chiều sâu suy nghĩ và vai trò của bạn.",
      },
      {
        question: "Có nên dùng cùng một câu chuyện cho nhiều câu hỏi trong cùng buổi phỏng vấn không?",
        answer: "Nên tránh lặp nguyên văn. Một câu chuyện có thể nhìn từ nhiều góc (kỹ thuật, xung đột, học hỏi), nhưng trong một buổi hãy dùng các câu chuyện khác nhau để cho thấy bề rộng kinh nghiệm. Đó là lý do cần chuẩn bị 6 tới 8 câu chuyện.",
      },
    ],
  },
  {
    id: "behavioral-middle-02",
    level: "middle",
    section: "Phương pháp & giới thiệu",
    topics: ["introduction", "elevator-pitch"],
    question: "\"Hãy giới thiệu về bản thân\" và \"Bạn thấy mình ở đâu sau 3–5 năm nữa?\" Trả lời thế nào để vừa ngắn gọn vừa định hướng được cuộc phỏng vấn theo thế mạnh của mình?",
    answer: "Nói trong 1,5–2 phút theo mạch hiện tại, quá khứ, tương lai: vai trò và thế mạnh hiện tại, 1–2 thành tựu tiêu biểu có số liệu liên quan tới vị trí đang ứng tuyển, và vì sao bạn quan tâm tới vị trí này. Đây không phải lúc đọc lại toàn bộ CV.",
    explanation: [
      "Câu mở đầu định hướng cả buổi phỏng vấn: những gì bạn nhắc tới thường sẽ được hỏi tiếp. Hãy chủ động đặt vào đó các 'mồi' mà bạn muốn được hỏi sâu, như dự án phân tán bạn hiểu rõ nhất hay sự cố bạn xử lý tốt nhất.",
      "Tùy chỉnh theo vị trí: ứng tuyển backend fintech thì nhấn vào tính đúng đắn và xử lý giao dịch, ứng tuyển vị trí scale cao thì nhấn vào hiệu năng và vận hành. Kết thúc bằng một câu nối sang công ty để thể hiện bạn đã tìm hiểu về họ.",
      "Tránh: kể từ thời đại học theo trình tự thời gian, liệt kê công nghệ không có ngữ cảnh ('em biết Java, Go, Docker, K8s...'), nói quá dài, hoặc nói về thông tin cá nhân không liên quan. Luyện tới mức nói tự nhiên, không như đọc thuộc lòng.",
      "Câu hỏi về 3–5 năm kiểm tra bạn có định hướng không, định hướng đó có khớp với những gì công ty cung cấp được không, và bạn có định gắn bó đủ lâu không. Tìm hiểu career ladder của họ (IC và quản lý) và nêu một hướng thực tế: 'Em muốn đi sâu về hệ phân tán tới mức senior hay staff, dẫn dắt kỹ thuật một mảng.' Gắn mục tiêu với hành động hiện tại: 'Vị trí này cho em cơ hội vận hành hệ thống quy mô lớn, là bước cần thiết để đạt được điều đó.'",
    ],
    example: String.raw`"Em là backend engineer 4 năm kinh nghiệm, hiện làm ở nhóm thanh toán của một công ty thương mại điện tử, chủ yếu với Go và PostgreSQL. Việc em tự hào nhất là dẫn dắt việc tách luồng thanh toán ra khỏi monolith, giúp hệ thống chịu được gấp 5 lần tải dịp sale mà không có sự cố lớn. Trước đó em làm 2 năm ở một startup, nơi em học cách tự lo từ code tới vận hành. Em đang tìm môi trường có quy mô lớn hơn về hệ phân tán, và bài viết của team anh chị về việc chuyển sang event-driven là lý do em ứng tuyển."`,
    followUps: [
      {
        question: "Chưa biết mình muốn theo hướng kỹ thuật hay quản lý thì trả lời sao?",
        answer: "Nói thật kèm kế hoạch: 'Trước mắt em muốn đi sâu kỹ thuật tới mức có thể dẫn dắt một mảng. Trong quá trình đó em sẽ thử mentoring và dẫn dắt dự án để biết mình hợp với hướng nào.' Câu trả lời này cho thấy tự nhận thức và có lộ trình.",
      },
      {
        question: "Có nên nói về dự định khởi nghiệp hay du học không?",
        answer: "Thường không nên nếu đó là kế hoạch trong vài năm tới, vì người phỏng vấn sẽ lo bạn rời đi sớm. Nếu là mong muốn dài hạn, có thể nói về kỹ năng muốn phát triển (hiểu sản phẩm, dẫn dắt) mà không nhấn vào việc rời đi.",
      },
      {
        question: "Phỏng vấn bằng tiếng Anh thì phần giới thiệu cần chuẩn bị khác gì?",
        answer: "Viết và luyện riêng bằng tiếng Anh, không dịch từ bản tiếng Việt, dùng câu ngắn và động từ mạnh (led, designed, reduced). Chuẩn bị cách nói các con số và thuật ngữ kỹ thuật thật trôi chảy, vì đây là phần mở đầu tạo ấn tượng.",
      },
    ],
  },
  {
    id: "behavioral-middle-03",
    level: "middle",
    section: "Phương pháp & giới thiệu",
    topics: ["motivation", "job-change"],
    question: "\"Vì sao bạn muốn rời công ty hiện tại, và vì sao chọn chúng tôi?\" Trả lời thế nào cho chân thật, không tiêu cực, và cho thấy bạn đã tìm hiểu kỹ về công ty?",
    answer: "Tập trung vào điều bạn muốn hướng tới thay vì điều bạn muốn tránh: cơ hội học hỏi, quy mô, lĩnh vực, vai trò. Nói thật nhưng ngắn gọn, không chê bai công ty, sếp hay đồng nghiệp cũ, và nối lý do đó với những gì vị trí mới mang lại.",
    explanation: [
      "Người phỏng vấn đánh giá hai điều: lý do của bạn có hợp lý và bền vững không (bạn có rời công ty họ vì cùng lý do không), và thái độ của bạn khi nói về người khác. Chê công ty cũ khiến họ nghĩ bạn cũng sẽ nói về họ như vậy.",
      "Lý do tốt: 'Hệ thống hiện tại đã ổn định, em muốn làm việc ở quy mô traffic lớn hơn', 'Em muốn đi sâu vào hạ tầng dữ liệu, mảng mà công ty hiện tại không có', 'Em đã ở đó 3 năm và học được nhiều, giờ muốn thử thách mới'. Lý do về lương có thể nói thẳng nhưng nên kèm động lực nghề nghiệp.",
      "Nếu có lý do khó nói (bị cắt giảm, công ty gặp khó khăn), hãy nói thật một cách trung tính và ngắn gọn ('công ty tái cấu trúc và cắt giảm cả team'), rồi chuyển sang những gì bạn đã làm được và đang tìm kiếm.",
      "Phần 'vì sao chọn chúng tôi' cần lý do cụ thể, không thể nói y hệt về công ty khác. Tìm hiểu trước sản phẩm, blog kỹ thuật, bài nói ở hội thảo, tin tuyển dụng (cho biết họ đang gặp vấn đề gì), dùng thử sản phẩm. Nêu 2–3 lý do: về sản phẩm hay sứ mệnh, về thách thức kỹ thuật, về con người hay văn hóa, mỗi lý do kèm chi tiết và một câu nối với kinh nghiệm của bạn.",
    ],
    followUps: [
      {
        question: "CV có khoảng trống hay nhảy việc nhiều thì giải thích thế nào?",
        answer: "Thật, ngắn gọn và không phòng thủ: nêu lý do (cắt giảm, công ty đóng cửa, việc gia đình, học thêm), những gì bạn đã làm trong thời gian đó, và vì sao lần này bạn tìm sự gắn bó. Với nhảy việc nhiều, nhận ra mẫu hình và nêu điều đã học được về cách chọn công việc.",
      },
      {
        question: "Lý do thật là lương thấp thì có nên nói không?",
        answer: "Có thể nói thẳng nhưng nên kèm động lực nghề nghiệp: 'Mức đãi ngộ hiện tại chưa phản ánh đúng phạm vi công việc em đang làm, và em cũng muốn thử thách ở quy mô lớn hơn.' Chỉ nói về lương thì có vẻ bạn sẽ rời đi ngay khi có nơi trả cao hơn.",
      },
      {
        question: "Người phỏng vấn hỏi 'bạn đang ứng tuyển những công ty nào khác?' thì sao?",
        answer: "Có thể nói chung về loại công ty hay lĩnh vực bạn đang tìm (fintech, quy mô lớn) để cho thấy sự nhất quán, không cần nêu tên. Nếu đang có offer khác và muốn đẩy nhanh quy trình, có thể nói rõ mốc thời gian một cách lịch sự.",
      },
    ],
  },
  {
    id: "behavioral-middle-05",
    level: "middle",
    section: "Phương pháp & giới thiệu",
    topics: ["project-deep-dive", "ownership"],
    question: "\"Kể về dự án bạn tự hào nhất.\" Trình bày thế nào để vượt qua các câu hỏi đào sâu?",
    answer: "Chọn dự án bạn có vai trò rõ ràng và hiểu tận gốc. Trình bày bối cảnh và mục tiêu, kiến trúc tổng thể, phần bạn trực tiếp làm, các quyết định kỹ thuật kèm lý do và phương án đã cân nhắc, khó khăn lớn nhất, kết quả đo được, và điều bạn sẽ làm khác nếu làm lại.",
    explanation: [
      "Đây thường là câu hỏi kéo dài 15–30 phút vì người phỏng vấn sẽ hỏi sâu từng lớp: vì sao chọn Kafka mà không dùng RabbitMQ, nếu traffic tăng 10 lần thì cái gì hỏng đầu tiên, xử lý trùng lặp message thế nào. Họ đang kiểm tra bạn hiểu thật hay chỉ đứng cạnh người làm.",
      "Chuẩn bị: vẽ lại sơ đồ kiến trúc (có thể phải vẽ trên bảng), nhớ các con số (QPS, dung lượng dữ liệu, latency, số người trong team), liệt kê 3 quyết định kỹ thuật quan trọng cùng trade-off, và 1–2 lỗi hay sự cố đã gặp cùng cách xử lý.",
      "Câu 'nếu làm lại bạn làm khác gì' rất quan trọng với vị trí senior: nó cho thấy bạn biết tự phản tư. Câu trả lời tốt là thừa nhận một quyết định chưa tối ưu, giải thích vì sao lúc đó đã chọn như vậy, và bây giờ bạn sẽ làm gì khác.",
    ],
    followUps: [
      {
        question: "Người phỏng vấn hỏi 'nếu traffic tăng 10 lần thì thành phần nào hỏng đầu tiên?' thì trả lời sao?",
        answer: "Chỉ ra nút cổ chai cụ thể dựa trên số liệu thật của hệ thống (database ghi, một dependency đồng bộ, hàng đợi), giải thích vì sao, và nêu cách bạn sẽ xử lý. Câu hỏi này kiểm tra bạn có hiểu giới hạn của hệ thống mình làm hay không.",
      },
      {
        question: "Dự án tự hào nhất là của công ty cũ có thông tin bí mật thì kể thế nào?",
        answer: "Mô tả ở mức kiến trúc và bài toán, đổi tên miền nghiệp vụ hay làm tròn con số khi cần, và nói rõ 'em không thể chia sẻ chi tiết X vì thỏa thuận bảo mật'. Người phỏng vấn tôn trọng điều đó, miễn là bạn vẫn giải thích được tư duy kỹ thuật.",
      },
      {
        question: "Nên chọn dự án mới nhất hay dự án ấn tượng nhất?",
        answer: "Dự án mà bạn có vai trò rõ nhất và hiểu sâu nhất, ưu tiên gần đây và liên quan tới vị trí ứng tuyển. Dự án ấn tượng nhưng bạn chỉ làm một phần nhỏ sẽ bị lộ khi hỏi sâu.",
      },
    ],
  },
  {
    id: "behavioral-middle-06",
    level: "middle",
    section: "Phương pháp & giới thiệu",
    topics: ["strengths", "weaknesses", "self-awareness"],
    question: "\"Điểm mạnh và điểm yếu của bạn là gì?\" Trả lời phần điểm yếu thế nào cho thật mà vẫn an toàn?",
    answer: "Điểm mạnh: chọn 1–2 điểm liên quan tới vị trí và chứng minh bằng ví dụ ngắn. Điểm yếu: chọn một điểm có thật, không phải năng lực cốt lõi của vị trí, mô tả nó từng ảnh hưởng thế nào, và bạn đang cải thiện ra sao với bằng chứng cụ thể.",
    explanation: [
      "Tránh các câu trả lời giả như 'em quá cầu toàn' hay 'em làm việc quá chăm chỉ'. Người phỏng vấn đã nghe hàng trăm lần và hiểu đó là né tránh. Họ đánh giá khả năng tự nhận thức và khả năng tiến bộ chứ không tìm cớ loại bạn.",
      "Ví dụ điểm yếu tốt: 'Em từng ngại nói khi không đồng ý trong họp, dẫn tới một lần thiết kế đi sai hướng mà em đã thấy trước. Từ đó em tập viết ý kiến trước buổi họp và chủ động hỏi để làm rõ, và quý trước em là người đề xuất bỏ một giải pháp cache không cần thiết.'",
      "Không chọn điểm yếu chí mạng với vị trí (backend mà nói 'em yếu về database'), và không thừa nhận vấn đề về thái độ hay tính chính trực. Điểm mạnh cũng cần bằng chứng: 'em giỏi debug' thì kể ngắn một lần bạn tìm ra lỗi mà người khác bế tắc.",
    ],
    followUps: [
      {
        question: "Được hỏi 'đồng nghiệp hay sếp cũ sẽ nhận xét bạn thế nào?' thì sao?",
        answer: "Nêu 2–3 nhận xét có thật (tốt nhất là từ đánh giá hiệu suất hay feedback cụ thể bạn từng nhận), kèm một điểm họ góp ý bạn cần cải thiện và bạn đã làm gì với nó. Cho thấy bạn thật sự lắng nghe feedback.",
      },
      {
        question: "Có nên chọn điểm yếu kỹ thuật (ví dụ chưa giỏi frontend) không?",
        answer: "Được, nếu nó không phải năng lực cốt lõi của vị trí và bạn có kế hoạch cải thiện hay lý do rõ ràng. Với backend, 'em chưa nhiều kinh nghiệm với Kubernetes và đang tự học bằng cách triển khai dự án cá nhân' là chấp nhận được.",
      },
      {
        question: "Làm sao kể điểm mạnh mà không nghe như khoe khoang?",
        answer: "Dùng sự kiện thay vì tính từ: thay vì 'em giỏi debug', kể ngắn một lần bạn tìm ra nguyên nhân của một lỗi mà nhiều người đã bỏ cuộc, cách bạn làm, và kết quả. Để người nghe tự rút ra kết luận.",
      },
    ],
  },
  {
    id: "behavioral-senior-01",
    level: "senior",
    section: "Phương pháp & giới thiệu",
    topics: ["seniority", "scope", "impact"],
    question: "\"Theo bạn, điều gì phân biệt một senior engineer với một middle engineer? Bạn đã thể hiện điều đó thế nào?\"",
    answer: "Senior không chỉ code tốt hơn mà có phạm vi ảnh hưởng rộng hơn: tự xác định và giải quyết vấn đề mơ hồ mà không cần giao việc chi tiết, cân nhắc trade-off ở tầm hệ thống và nghiệp vụ, chủ động giảm rủi ro, nâng năng lực của người xung quanh, và chịu trách nhiệm tới kết quả cuối cùng chứ không dừng ở việc hoàn thành ticket.",
    explanation: [
      "Câu hỏi này kiểm tra bạn có tự nhận thức về cấp độ không, và có bằng chứng không. Đừng dừng ở định nghĩa. Hãy đưa 2–3 ví dụ: một lần bạn phát hiện và xử lý một vấn đề không ai giao, một quyết định kỹ thuật bạn dẫn dắt với nhiều bên liên quan, một người bạn giúp phát triển.",
      "Các tín hiệu senior người phỏng vấn tìm: nói về vấn đề và tác động trước khi nói về giải pháp, chủ động nêu rủi ro và cách giảm thiểu, biết khi nào nên chọn giải pháp đơn giản, nhắc tới vận hành (giám sát, rollback, on-call), và dùng 'tôi' cho trách nhiệm nhưng ghi nhận công của người khác.",
      "Tránh tự đánh giá quá cao mà không có bằng chứng, hoặc đo seniority bằng số năm hay số công nghệ đã dùng. Nhiều công ty công bố khung năng lực theo cấp, hãy đọc trước để dùng đúng ngôn ngữ của họ.",
    ],
    followUps: [
      {
        question: "Bạn đã từng tạo ảnh hưởng vượt ra ngoài team của mình chưa?",
        answer: "Kể một việc cụ thể: thư viện hay công cụ được nhiều team dùng, tiêu chuẩn kỹ thuật bạn đề xuất được áp dụng rộng, sự cố xuyên team bạn dẫn dắt xử lý. Phạm vi ảnh hưởng là tiêu chí chính phân biệt các cấp senior trở lên.",
      },
      {
        question: "Senior có cần viết nhiều code không?",
        answer: "Vẫn cần giữ kỹ năng và viết code ở những phần khó hay quan trọng nhất, nhưng phần lớn giá trị đến từ việc khiến team làm hiệu quả hơn: thiết kế, review, gỡ vướng, mentoring, giảm rủi ro. Nêu được tỉ lệ thời gian của bạn và lý do.",
      },
      {
        question: "Kể về một lần bạn chủ động giảm rủi ro mà không ai yêu cầu.",
        answer: "Ví dụ phát hiện một điểm lỗi duy nhất hay một chứng chỉ sắp hết hạn chưa được tự động hóa, đánh giá tác động, đề xuất và thực hiện cách khắc phục trước khi nó gây sự cố. Cho thấy tư duy chủ động và trách nhiệm với hệ thống.",
      },
    ],
  },

  // ---------- 2. Làm việc nhóm & giao tiếp ----------
  {
    id: "behavioral-middle-08",
    level: "middle",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["conflict", "technical-disagreement"],
    question: "\"Kể về một lần bạn bất đồng với đồng nghiệp về một giải pháp kỹ thuật.\"",
    answer: "Chọn một bất đồng thật về kỹ thuật, không phải xung đột cá nhân. Trình bày: hai quan điểm và lý do của mỗi bên (cả của người kia), cách bạn đưa cuộc tranh luận về dữ liệu hay tiêu chí chung (benchmark, prototype, yêu cầu nghiệp vụ), kết quả cuối cùng, và quan hệ làm việc sau đó.",
    explanation: [
      "Người phỏng vấn đánh giá: bạn có lắng nghe và hiểu quan điểm khác không, có tranh luận bằng lý lẽ thay vì cảm xúc hay cấp bậc không, có biết 'disagree and commit' khi quyết định không theo ý mình không, và có giữ được quan hệ tốt không.",
      "Câu chuyện tốt không nhất thiết là bạn thắng. Một kết thúc như 'sau khi đo thì giải pháp của anh ấy tốt hơn trong bối cảnh này, và em học được rằng...' thường còn tạo ấn tượng tốt hơn, vì nó cho thấy bạn đặt kết quả lên trên cái tôi.",
      "Tránh: kể chuyện mà người kia là phản diện, không có cách giải quyết cụ thể (chỉ 'cuối cùng sếp quyết'), hoặc bất đồng quá nhỏ nhặt (đặt tên biến). Nêu được bài học về cách làm việc, như viết tài liệu thiết kế sớm để tranh luận diễn ra trước khi code.",
    ],
    example: String.raw`S: Team cần thêm cache cho API danh mục sản phẩm. Đồng nghiệp đề xuất cache cục bộ trong process, em muốn dùng Redis.
T: Hai bên cần thống nhất trong 2 ngày để kịp sprint.
A: Em đề nghị viết ra tiêu chí: độ trễ, độ tươi dữ liệu, chi phí vận hành. Em đo thử: dữ liệu chỉ 20MB, cập nhật vài lần một ngày, chấp nhận trễ 1 phút. Với các tiêu chí đó, cache cục bộ đơn giản hơn và nhanh hơn.
R: Team chọn cache cục bộ có TTL 60 giây; p95 giảm từ 120ms xuống 15ms, không thêm hạ tầng. Em rút ra là nên thống nhất tiêu chí trước khi tranh luận giải pháp.`,
    followUps: [
      {
        question: "Nếu cuối cùng team chọn giải pháp mà bạn không đồng ý thì bạn làm gì?",
        answer: "Disagree and commit: nêu rõ quan điểm và rủi ro một lần (có ghi lại), rồi cam kết thực hiện hết sức như thể đó là quyết định của mình, và theo dõi các chỉ số để cả team cùng học nếu rủi ro xảy ra. Không âm thầm làm theo cách riêng hay chờ để nói 'tôi đã bảo mà'.",
      },
      {
        question: "Bất đồng với người có cấp bậc cao hơn nhiều thì xử lý thế nào?",
        answer: "Vẫn trình bày quan điểm bằng dữ liệu và tôn trọng, tốt nhất là riêng tư trước, tập trung vào mục tiêu chung, và đề nghị thử nghiệm nhỏ để kiểm chứng nếu có thể. Người phỏng vấn tìm sự can đảm có kiểm soát, không phải im lặng hay đối đầu.",
      },
      {
        question: "Làm sao giảm bất đồng kéo dài trong team?",
        answer: "Viết tài liệu thiết kế sớm để thảo luận trước khi code, thống nhất tiêu chí đánh giá trước khi so giải pháp, đặt thời hạn và người ra quyết định cuối cùng, và ghi lại quyết định kèm lý do (ADR) để không tranh luận lại cùng vấn đề.",
      },
    ],
  },
  {
    id: "behavioral-middle-09",
    level: "middle",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["feedback", "code-review", "growth-mindset"],
    question: "\"Kể về một lần bạn nhận feedback tiêu cực. Bạn đã phản ứng thế nào?\"",
    answer: "Kể một feedback có thật và có giá trị (về code, cách giao tiếp, cách ước lượng), phản ứng ban đầu của bạn (thật thà, kể cả khi lúc đầu bạn thấy khó chịu), cách bạn tìm hiểu để hiểu đúng vấn đề, hành động thay đổi cụ thể, và kết quả cho thấy bạn đã tiến bộ.",
    explanation: [
      "Người phỏng vấn tìm khả năng tiếp nhận góp ý mà không phòng thủ, và biến góp ý thành hành động. Người không thể nhận feedback sẽ khó phát triển và khó làm việc chung, nên đây là câu hỏi lọc quan trọng.",
      "Feedback tốt để kể: 'PR của em quá lớn khiến review chậm và sót lỗi', 'em cập nhật tiến độ quá ít nên PM bất ngờ khi trễ hạn', 'tài liệu thiết kế của em thiếu phần rủi ro'. Hành động cụ thể: chia PR nhỏ dưới 400 dòng, cập nhật tiến độ hai lần mỗi tuần, thêm mục rủi ro và rollback vào mẫu tài liệu.",
      "Tránh kể feedback mà bạn cho là sai rồi chứng minh mình đúng, hoặc feedback vô hại không có thay đổi gì. Kết thúc bằng việc giờ đây bạn chủ động xin feedback như thế nào, cho thấy đó đã thành thói quen.",
    ],
    followUps: [
      {
        question: "Nếu bạn không đồng ý với feedback nhận được thì sao?",
        answer: "Trước tiên hỏi thêm để hiểu đúng (ví dụ cụ thể, tác động họ thấy), cân nhắc có phần nào đúng không. Nếu vẫn không đồng ý, trao đổi bình tĩnh với dữ liệu. Câu chuyện tốt thường cho thấy bạn tìm ra phần hợp lý trong feedback dù lúc đầu thấy khó chấp nhận.",
      },
      {
        question: "Bạn chủ động xin feedback như thế nào?",
        answer: "Hỏi cụ thể thay vì chung chung ('Bài trình bày thiết kế hôm qua có chỗ nào khó hiểu không?' thay vì 'Anh thấy em thế nào?'), hỏi sau các mốc quan trọng, và cho thấy bạn đã hành động theo feedback trước đó để người khác sẵn lòng góp ý tiếp.",
      },
      {
        question: "Code review của bạn bị góp ý gay gắt trước mặt cả team thì phản ứng thế nào?",
        answer: "Tách nội dung khỏi cách nói: xem góp ý có đúng về kỹ thuật không và sửa nếu đúng. Nếu cách góp ý gây tổn thương, trao đổi riêng với người đó sau, nói về tác động chứ không công kích. Đề xuất quy ước review chung cho team nếu đây là vấn đề lặp lại.",
      },
    ],
  },
  {
    id: "behavioral-middle-10",
    level: "middle",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["communication", "non-technical-stakeholders"],
    question: "Kể về một lần bạn phải giải thích một vấn đề kỹ thuật phức tạp cho người không chuyên (PM, ban giám đốc, khách hàng) để họ ra quyết định. Bạn giao tiếp hiệu quả thế nào trong môi trường remote hay khác múi giờ?",
    answer: "Nêu bối cảnh và người nghe (PM, khách hàng, ban giám đốc), điều họ thực sự cần biết để ra quyết định, cách bạn chuyển nội dung sang ngôn ngữ tác động (thời gian, chi phí, rủi ro cho người dùng) thay vì chi tiết kỹ thuật, công cụ bạn dùng (ví dụ so sánh, sơ đồ đơn giản, các phương án kèm đánh đổi), và quyết định đạt được.",
    explanation: [
      "Kỹ năng này rất quan trọng với backend vì nhiều vấn đề hạ tầng vô hình với người khác: nợ kỹ thuật, rủi ro mở rộng, sự cố. Giải thích tốt giúp team có được thời gian và nguồn lực cho việc cần làm.",
      "Kỹ thuật hiệu quả: bắt đầu bằng kết luận và lựa chọn, sau đó mới giải thích nếu họ hỏi. Đưa ra 2–3 phương án kèm chi phí và rủi ro, thay vì một câu trả lời 'đúng' duy nhất. Dùng so sánh dễ hiểu (index giống mục lục sách). Kiểm tra lại họ hiểu đúng chưa bằng cách nhờ họ tóm tắt.",
      "Ví dụ hay: giải thích cho PM vì sao cần 2 tuần để migrate database trước khi làm tính năng mới, bằng cách nêu rủi ro (sự cố khi chạy khuyến mãi tháng sau) và tác động (mỗi giờ downtime mất khoảng X doanh thu), rồi đề xuất phương án chia nhỏ để vẫn giao được một phần tính năng.",
      "Trong môi trường remote, giao tiếp bằng văn bản là kỹ năng cốt lõi: tin nhắn hỏi kèm đủ ngữ cảnh (đã thử gì, câu hỏi cụ thể) thay vì 'anh ơi' rồi chờ, tài liệu hóa quyết định để người vắng mặt nắm được, cập nhật tiến độ chủ động, và bàn giao cuối ngày cho đồng nghiệp ở múi giờ khác. Kể về khó khăn đã gặp (hiểu lầm do thiếu ngữ cảnh) và cách bạn điều chỉnh thuyết phục hơn là khẳng định 'em làm remote rất tốt'.",
    ],
    followUps: [
      {
        question: "Người nghe vẫn không hiểu sau khi bạn giải thích thì làm gì?",
        answer: "Đổi cách tiếp cận: hỏi họ đang lo ngại điều gì nhất, dùng ví dụ hay so sánh khác, vẽ sơ đồ đơn giản, hay đưa ra các phương án với chi phí và rủi ro thay vì giải thích cơ chế. Mục tiêu là họ ra được quyết định, không phải hiểu hết kỹ thuật.",
      },
      {
        question: "Viết một bản cập nhật tình trạng sự cố cho ban giám đốc cần gì?",
        answer: "Tác động lên người dùng và doanh thu, trạng thái hiện tại, việc đang làm, thời điểm cập nhật tiếp theo, viết ngắn và không dùng thuật ngữ. Chi tiết kỹ thuật để dành cho kênh kỹ thuật và postmortem.",
      },
      {
        question: "Làm sao để các cuộc họp với đồng nghiệp khác múi giờ hiệu quả?",
        answer: "Gửi tài liệu và câu hỏi trước để thời gian họp dành cho thảo luận, ghi lại quyết định và việc cần làm ngay sau họp, luân phiên khung giờ để không ai luôn phải họp ngoài giờ, và chuyển những gì có thể sang trao đổi bất đồng bộ.",
      },
    ],
  },
  {
    id: "behavioral-middle-11",
    level: "middle",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["ambiguity", "requirements"],
    question: "\"Kể về một lần bạn nhận một yêu cầu mơ hồ, không rõ ràng. Bạn đã làm gì?\"",
    answer: "Thể hiện cách bạn chủ động làm rõ: xác định mục tiêu thật sự đằng sau yêu cầu, liệt kê các giả định và câu hỏi rồi hỏi đúng người, đề xuất phạm vi nhỏ nhất để kiểm chứng sớm (prototype, mockup, tài liệu ngắn), xác nhận lại bằng văn bản, rồi mới làm và cập nhật thường xuyên.",
    explanation: [
      "Yêu cầu mơ hồ là bình thường trong thực tế. Người phỏng vấn muốn biết bạn có chủ động làm rõ hay ngồi chờ, có làm sai hướng rồi đổ lỗi cho yêu cầu không, và có biết khi nào thì đủ rõ để bắt đầu.",
      "Ví dụ: 'làm báo cáo doanh thu cho sales'. Câu hỏi cần làm rõ: ai dùng, để ra quyết định gì, cần cập nhật theo thời gian thực hay theo ngày, mức chi tiết tới đâu, đã có cách làm tạm thời nào chưa. Rất có thể nhu cầu thật chỉ là một file export hằng tuần chứ không phải dashboard realtime.",
      "Với senior, nhấn mạnh việc biến sự mơ hồ thành một kế hoạch rõ ràng cho cả team: viết tài liệu một trang về mục tiêu, phạm vi, ngoài phạm vi, câu hỏi còn mở, và các mốc kiểm tra. Đây là năng lực được đánh giá cao ở cấp senior trở lên.",
    ],
    followUps: [
      {
        question: "Khi nào thì đủ rõ để bắt đầu làm?",
        answer: "Khi đã rõ mục tiêu, người dùng chính, tiêu chí thành công, và những gì nằm ngoài phạm vi, còn các câu hỏi chi tiết có thể trả lời trong quá trình làm. Bắt đầu bằng phần nhỏ nhất kiểm chứng được giả định quan trọng nhất.",
      },
      {
        question: "Người yêu cầu không trả lời câu hỏi của bạn thì sao?",
        answer: "Ghi rõ các giả định bạn sẽ dùng, gửi cho họ kèm thời hạn ('nếu không có góp ý tới thứ Năm, em sẽ làm theo giả định A'), và báo cho người quản lý nếu thiếu thông tin chặn tiến độ. Không ngồi chờ, cũng không im lặng làm theo phỏng đoán.",
      },
      {
        question: "Phát hiện giữa chừng rằng yêu cầu ban đầu sai thì xử lý thế nào?",
        answer: "Dừng lại và báo ngay, kèm dữ liệu cho thấy vì sao sai và đề xuất hướng điều chỉnh, thay vì làm tiếp cho đúng yêu cầu. Chi phí sửa hướng sớm luôn thấp hơn sau khi đã xong.",
      },
    ],
  },
  {
    id: "behavioral-middle-12",
    level: "middle",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["teamwork", "accountability"],
    question: "\"Kể về một lần một thành viên trong team không hoàn thành phần việc, ảnh hưởng tới bạn. Bạn xử lý thế nào?\"",
    answer: "Thể hiện việc tìm hiểu nguyên nhân trước khi phán xét (họ bị quá tải, bị chặn, hay hiểu sai yêu cầu), nói chuyện trực tiếp và riêng với người đó một cách tôn trọng, đề xuất giúp đỡ hoặc điều chỉnh, chỉ báo lên cấp trên khi cần thiết và minh bạch, đồng thời giữ cho dự án đi đúng hướng.",
    explanation: [
      "Người phỏng vấn đánh giá sự trưởng thành: không đổ lỗi, không âm thầm làm hộ rồi bực bội, cũng không báo cáo sau lưng ngay lập tức. Họ cũng xem bạn có ưu tiên mục tiêu chung của team không.",
      "Câu chuyện tốt thường hé lộ nguyên nhân hệ thống: người đó bị kéo sang hỗ trợ sự cố mà không ai biết, hoặc nhiệm vụ không rõ ràng. Giải pháp cũng mang tính hệ thống: daily standup thật sự, ghi rõ ai làm gì, báo sớm khi bị chặn.",
      "Tránh kể theo kiểu 'đồng nghiệp lười, em phải làm hết'. Kể cả khi đúng như vậy, hãy tập trung vào cách bạn giao tiếp và cách team cải thiện, không phải vào việc hạ thấp người khác.",
    ],
    followUps: [
      {
        question: "Nếu nói chuyện trực tiếp mà tình hình không thay đổi thì sao?",
        answer: "Báo cho người quản lý một cách minh bạch, tập trung vào tác động tới dự án và những gì đã thử, không phán xét cá nhân. Đồng thời điều chỉnh kế hoạch để giảm rủi ro cho mục tiêu chung.",
      },
      {
        question: "Bạn có làm hộ phần việc của đồng nghiệp không?",
        answer: "Có thể giúp tạm thời để không chặn dự án, nhưng làm rõ với người đó và người quản lý, để vấn đề gốc được xử lý. Âm thầm làm hộ khiến vấn đề không bao giờ được giải quyết và bạn dần quá tải.",
      },
      {
        question: "Làm sao phát hiện sớm việc một thành viên đang gặp khó khăn?",
        answer: "Daily standup có trao đổi thật về vướng mắc, chia việc nhỏ để thấy tiến độ thường xuyên, và tạo môi trường mà việc báo khó khăn sớm được khuyến khích chứ không bị đánh giá tiêu cực.",
      },
    ],
  },
  {
    id: "behavioral-middle-29",
    level: "middle",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["customer-focus", "stakeholders", "support"],
    question: "\"Kể về một lần bạn trực tiếp hỗ trợ khách hàng hay một team nội bộ giải quyết vấn đề kỹ thuật gấp.\" Người phỏng vấn tìm điều gì ở câu hỏi này?",
    answer: "Họ đánh giá tư duy hướng tới khách hàng: hiểu tác động thật lên người dùng, giao tiếp rõ ràng với người đang bực bội, cân bằng giữa giải pháp tạm thời nhanh và sửa gốc, và biến vấn đề lẻ thành cải tiến cho mọi khách hàng. Kể theo STAR: mức độ ảnh hưởng tới khách hàng, cách bạn nắm thông tin và cập nhật cho họ, hành động kỹ thuật, và thay đổi sau đó (tài liệu, cảnh báo, sửa lỗi gốc).",
    explanation: [
      "Kỹ sư backend thường xa khách hàng, nên câu chuyện cho thấy bạn hiểu và quan tâm tới trải nghiệm của họ là điểm cộng. Ví dụ: một đối tác tích hợp API báo lỗi webhook không nhận được, bạn tham gia trực tiếp, phát hiện lỗi do họ dùng chứng chỉ TLS cũ, hướng dẫn họ khắc phục, và sau đó thêm thông báo lỗi rõ ràng hơn cùng trang tài liệu xử lý sự cố.",
      "Điểm mạnh của câu chuyện là phần sau: một khách hàng gặp vấn đề thường có nhiều khách hàng khác gặp mà không báo. Thêm chỉ số theo dõi, cải thiện thông báo lỗi hay tài liệu, giảm số ticket hỗ trợ cùng loại là kết quả đo được tốt.",
      "Tránh kể theo kiểu đổ lỗi cho khách hàng ('họ dùng sai') hay cho bộ phận hỗ trợ. Kể cả khi lỗi ở phía khách hàng, câu hỏi tốt hơn là 'vì sao sản phẩm của mình khiến họ dễ dùng sai'.",
    ],
    followUps: [
      {
        question: "Khách hàng rất bực bội thì bạn giao tiếp thế nào?",
        answer: "Ghi nhận tác động mà họ đang chịu, không tranh luận về lỗi của ai, nói rõ bạn đang làm gì và khi nào cập nhật tiếp, và giữ đúng cam kết đó. Sự minh bạch và đều đặn làm dịu căng thẳng hơn lời hứa sửa nhanh.",
      },
      {
        question: "Giải pháp tạm thời hay sửa gốc, chọn cái nào trước?",
        answer: "Thường là giải pháp tạm thời để khách hàng tiếp tục làm việc, sau đó sửa gốc có kế hoạch. Nhưng phải ghi nhận và theo dõi giải pháp tạm thời để nó không trở thành vĩnh viễn.",
      },
      {
        question: "Làm sao giảm số lần kỹ sư phải hỗ trợ trực tiếp?",
        answer: "Thông báo lỗi có hướng dẫn cụ thể, tài liệu xử lý sự cố thường gặp, công cụ tự phục vụ cho đội hỗ trợ (xem trạng thái, gửi lại webhook), và dashboard cho khách hàng tự kiểm tra tích hợp của họ.",
      },
    ],
  },
  {
    id: "behavioral-middle-30",
    level: "middle",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["legacy", "maintenance", "attitude"],
    question: "\"Kể về một lần bạn được giao việc không hấp dẫn (bảo trì hệ thống cũ, sửa lỗi lặt vặt, nâng cấp phiên bản). Bạn làm gì với nó?\"",
    answer: "Người phỏng vấn kiểm tra thái độ và khả năng tạo giá trị từ việc không hào nhoáng. Câu chuyện tốt cho thấy bạn hiểu vì sao việc đó quan trọng với team hay khách hàng, làm nó một cách chuyên nghiệp, và biến nó thành cải tiến: tự động hóa phần lặp lại, ghi tài liệu cho hệ thống không ai hiểu, giảm số lỗi cùng loại, hay làm cho việc nâng cấp lần sau dễ hơn.",
    explanation: [
      "Ví dụ: được giao nâng cấp phiên bản framework cho 15 service mà không ai muốn làm. Bạn viết script tự động hóa phần thay đổi lặp lại, tạo checklist kiểm tra, ghi lại các vấn đề gặp phải, và lần nâng cấp tiếp theo mất 2 ngày thay vì 2 tuần. Đó là ownership với việc không ai muốn nhận.",
      "Hệ thống legacy thường là nơi kỹ sư học được nhiều nhất về các quyết định thực tế và hậu quả của chúng. Thể hiện sự tôn trọng với người viết code cũ (họ có ràng buộc của họ) thay vì chê bai, và nêu điều bạn học được.",
      "Tránh tỏ ra miễn cưỡng hay chê việc được giao. Cũng không cần giả vờ thích mọi việc, chỉ cần cho thấy bạn hiểu giá trị của nó và làm nó tốt.",
    ],
    followUps: [
      {
        question: "Bạn hiểu một hệ thống cũ không có tài liệu bằng cách nào?",
        answer: "Đọc code từ điểm vào (endpoint, job), chạy thử ở môi trường test, xem log và metric trên production, tìm người từng làm, viết test đặc tả hành vi hiện tại trước khi sửa, và ghi lại những gì học được cho người sau.",
      },
      {
        question: "Có nên đề xuất viết lại hệ thống cũ không?",
        answer: "Chỉ khi có lý do kinh doanh rõ ràng và chi phí duy trì vượt chi phí thay thế. Thường cải tiến dần (thêm test, tách module, strangler fig) ít rủi ro hơn nhiều so với viết lại toàn bộ.",
      },
      {
        question: "Làm sao để việc bảo trì được ghi nhận khi đánh giá hiệu suất?",
        answer: "Đo và trình bày kết quả: số sự cố giảm, thời gian tiết kiệm được, rủi ro bảo mật đã loại bỏ, công sức của team được giải phóng. Việc vô hình chỉ được ghi nhận khi được biến thành con số và câu chuyện.",
      },
    ],
  },
  {
    id: "behavioral-senior-02",
    level: "senior",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["pushback", "prioritization", "stakeholders"],
    question: "\"Kể về một lần bạn phản đối yêu cầu hay quyết định của manager hoặc PM.\"",
    answer: "Chọn tình huống bạn phản đối vì lý do chính đáng (rủi ro sự cố, nợ kỹ thuật nghiêm trọng, ước lượng phi thực tế). Thể hiện việc trình bày bằng dữ liệu và tác động tới nghiệp vụ, đề xuất phương án thay thế thay vì chỉ nói 'không', tôn trọng quyền quyết định cuối cùng, và kết quả ra sao.",
    explanation: [
      "Với senior, im lặng làm theo một kế hoạch mà bạn biết sẽ thất bại là thiếu trách nhiệm. Phản đối theo cách gây căng thẳng cũng không tốt. Người phỏng vấn tìm sự cân bằng: dũng cảm nói ra, có lý lẽ, mang tính xây dựng.",
      "Cách làm hiệu quả: hiểu mục tiêu thật của họ (vì sao cần ra mắt trước ngày X), trình bày rủi ro bằng ngôn ngữ của họ, đưa ra phương án như giảm phạm vi, ra mắt theo giai đoạn, hay dùng feature flag. Thường thì có thể đạt được mục tiêu nghiệp vụ theo cách an toàn hơn.",
      "Nếu cuối cùng quyết định không theo ý bạn: ghi lại rủi ro, cam kết thực hiện hết sức, và chuẩn bị biện pháp giảm thiểu. Câu chuyện mà bạn đã cảnh báo, sau đó rủi ro xảy ra, và nhờ đã chuẩn bị nên xử lý nhanh, rất thuyết phục nếu được kể không theo kiểu 'em đã bảo mà'.",
    ],
    followUps: [
      {
        question: "Nếu rủi ro bạn cảnh báo thật sự xảy ra sau đó thì bạn làm gì?",
        answer: "Tập trung xử lý sự cố trước, sau đó trong postmortem nói về quy trình ra quyết định (làm sao để rủi ro được cân nhắc đúng mức lần sau) thay vì nhấn vào việc mình đã đúng. Thái độ đó giúp bạn được tin tưởng hơn ở lần cảnh báo sau.",
      },
      {
        question: "Làm sao đưa ra phản đối với deadline mà không bị coi là thiếu hợp tác?",
        answer: "Bắt đầu bằng việc hiểu vì sao có deadline đó, đưa ra các phương án đạt được mục tiêu (cắt phạm vi, phát hành theo giai đoạn, thêm người cho phần cụ thể), và nói rõ rủi ro của từng phương án. Đó là giải quyết vấn đề cùng nhau, không phải từ chối.",
      },
      {
        question: "Có bao giờ bạn phản đối và sau đó nhận ra mình sai không?",
        answer: "Câu trả lời tốt thừa nhận có, kể ngắn trường hợp đó và bài học (ví dụ đã đánh giá quá cao rủi ro kỹ thuật so với giá trị kinh doanh của việc ra mắt sớm). Cho thấy bạn phản đối vì lý do chứ không vì cái tôi.",
      },
    ],
  },
  {
    id: "behavioral-senior-03",
    level: "senior",
    section: "Làm việc nhóm & giao tiếp",
    topics: ["influence", "cross-team", "leadership"],
    question: "\"Kể về một lần bạn phải thuyết phục một team khác (mà bạn không có quyền quản lý) thay đổi cách làm.\"",
    answer: "Thể hiện ảnh hưởng không dựa vào quyền hạn: hiểu động lực và ràng buộc của team kia, cho thấy lợi ích đối với chính họ (không chỉ với bạn), giảm chi phí thay đổi cho họ (tự làm phần khởi đầu, viết hướng dẫn, đóng góp PR), xây dựng đồng thuận từ từ, và đo lường kết quả.",
    explanation: [
      "Ví dụ điển hình: thuyết phục các team dùng chung một chuẩn logging hay tracing, chuyển sang API mới, hoặc sửa một service gây sự cố dây chuyền cho team bạn. Đây là năng lực cốt lõi ở cấp senior và staff, vì phần lớn vấn đề lớn đều xuyên nhiều team.",
      "Chiến thuật hiệu quả: bắt đầu bằng một team thử nghiệm và cho thấy kết quả, viết RFC để mọi người góp ý và cảm thấy được tham gia, tìm người ủng hộ ở team kia, và đặt việc thay đổi vào lộ trình của họ thay vì yêu cầu làm gấp.",
      "Nêu cả lúc gặp phản đối và cách bạn điều chỉnh đề xuất theo góp ý. Điều đó cho thấy bạn lắng nghe chứ không chỉ áp đặt. Kết quả nên có số liệu: bao nhiêu team đã áp dụng, sự cố giảm bao nhiêu.",
    ],
    followUps: [
      {
        question: "Team kia đồng ý nhưng không bao giờ làm thì sao?",
        answer: "Đưa việc đó vào lộ trình của họ với người quản lý của họ, giảm chi phí bằng cách tự đóng góp PR, và nếu thật sự quan trọng thì nâng lên mức tổ chức với dữ liệu về tác động. Đồng thời tìm cách giảm phụ thuộc của mình vào việc họ làm.",
      },
      {
        question: "RFC hiệu quả cần những phần nào?",
        answer: "Bối cảnh và vấn đề (kèm dữ liệu), mục tiêu và ngoài phạm vi, các phương án đã cân nhắc với trade-off, phương án đề xuất, kế hoạch chuyển đổi và rollback, rủi ro, và câu hỏi còn mở. Gửi sớm khi còn có thể thay đổi, không phải khi đã quyết xong.",
      },
      {
        question: "Ảnh hưởng tới người không chịu nghe dữ liệu thế nào?",
        answer: "Tìm hiểu điều họ thực sự quan tâm (rủi ro, công sức, uy tín), tìm người họ tin tưởng để cùng ủng hộ, và bắt đầu bằng một thử nghiệm nhỏ ít rủi ro để kết quả tự nói lên. Đôi khi cần chấp nhận chưa thuyết phục được và chờ thời điểm phù hợp hơn.",
      },
    ],
  },

  // ---------- 3. Sự cố & áp lực ----------
  {
    id: "behavioral-middle-14",
    level: "middle",
    section: "Sự cố & áp lực",
    topics: ["incident", "production", "debugging"],
    question: "\"Kể về một sự cố production nghiêm trọng mà bạn trực tiếp xử lý.\"",
    answer: "Trình bày theo dòng thời gian: phát hiện thế nào (cảnh báo hay người dùng báo), tác động (bao nhiêu người dùng, bao lâu), cách bạn giảm thiểu trước (rollback, tắt tính năng), cách tìm ra nguyên nhân gốc, cách sửa triệt để, và những thay đổi sau sự cố để không tái diễn.",
    explanation: [
      "Đây gần như là câu hỏi chắc chắn có với backend. Người phỏng vấn đánh giá: bình tĩnh dưới áp lực, ưu tiên khôi phục dịch vụ trước khi tìm nguyên nhân, phương pháp debug có hệ thống (dựa trên dữ liệu: metric, log, trace), giao tiếp trong lúc sự cố, và tư duy phòng ngừa.",
      "Chi tiết kỹ thuật làm câu chuyện đáng tin: 'p99 tăng từ 200ms lên 8s, connection pool của DB cạn, nguyên nhân là migration thêm index không CONCURRENTLY khóa bảng orders'. Người phỏng vấn kỹ thuật sẽ hỏi sâu vào các chi tiết này.",
      "Phần sau sự cố quan trọng không kém: postmortem không đổ lỗi, các hành động cụ thể (thêm cảnh báo, sửa quy trình migration, thêm test), và bạn đã theo dõi để đảm bảo các hành động đó được làm xong. Nếu sự cố do bạn gây ra, hãy thẳng thắn nhận trách nhiệm. Điều đó được đánh giá cao.",
    ],
    example: String.raw`S: 20h tối thứ Sáu, tỉ lệ lỗi checkout tăng lên 30% ngay sau một lần deploy.
T: Em là người trực on-call.
A: Em rollback trong 6 phút để khôi phục dịch vụ, thông báo trạng thái trên kênh sự cố cứ 15 phút một lần. Sau đó đọc trace thì thấy client HTTP mới không đặt timeout, nên khi cổng thanh toán chậm thì toàn bộ worker bị treo.
R: Tác động trong 11 phút, khoảng 2% đơn bị lỗi và được retry. Sau postmortem, em thêm lint bắt buộc có timeout cho mọi HTTP client và cảnh báo theo tỉ lệ lỗi checkout; quý sau không có sự cố tương tự.`,
    followUps: [
      {
        question: "Trong lúc xử lý sự cố, khi nào bạn quyết định rollback thay vì tìm nguyên nhân?",
        answer: "Khi sự cố xảy ra ngay sau một thay đổi và rollback an toàn, hãy rollback trước để khôi phục dịch vụ, tìm nguyên nhân sau. Chỉ tiếp tục điều tra trên production khi rollback không khả thi hay không liên quan tới thay đổi gần đây.",
      },
      {
        question: "Bạn giao tiếp với các bên liên quan trong lúc sự cố thế nào?",
        answer: "Một kênh sự cố duy nhất, cập nhật định kỳ (ví dụ 15–30 phút một lần dù chưa có tin mới) gồm tác động, trạng thái và bước tiếp theo, và một người phụ trách giao tiếp riêng khi sự cố lớn để người xử lý kỹ thuật không bị gián đoạn.",
      },
      {
        question: "Nếu chính bạn gây ra sự cố thì kể thế nào trong phỏng vấn?",
        answer: "Thẳng thắn nhận trách nhiệm ngay từ đầu, mô tả cách bạn phát hiện và khắc phục nhanh, rồi tập trung vào thay đổi hệ thống để lỗi đó không thể lặp lại (thêm kiểm tra tự động, quy trình). Đây thường là câu chuyện được đánh giá rất cao.",
      },
    ],
  },
  {
    id: "behavioral-middle-15",
    level: "middle",
    section: "Sự cố & áp lực",
    topics: ["mistake", "accountability", "learning"],
    question: "\"Kể về một sai lầm bạn đã mắc phải trong công việc.\"",
    answer: "Chọn một sai lầm thật, có hậu quả thật nhưng không quá nghiêm trọng hay liên quan tới đạo đức. Nhận trách nhiệm rõ ràng không đổ lỗi, kể cách bạn phát hiện và xử lý hậu quả, bài học rút ra, và thay đổi cụ thể trong cách làm việc để không lặp lại (tốt nhất là thay đổi mang lại lợi ích cho cả team).",
    explanation: [
      "Người phỏng vấn tìm sự trung thực và khả năng học hỏi. Ai cũng mắc lỗi. Người nói 'em không nhớ có sai lầm nào' bị đánh giá là thiếu tự nhận thức hoặc không trung thực.",
      "Ví dụ phù hợp: chạy lệnh cập nhật dữ liệu thiếu điều kiện WHERE trên staging và làm hỏng dữ liệu test của cả team, ước lượng sai thời gian dẫn tới trễ hạn, deploy cuối ngày thứ Sáu mà không theo dõi. Hành động khắc phục: dùng transaction và đếm số hàng trước khi commit, tạo checklist, tự động hóa bước dễ sai.",
      "Tỉ lệ thời gian: kể ngắn gọn sai lầm, dành phần lớn cho cách xử lý và bài học. Tránh chọn sai lầm 'giả' như 'em quá tận tâm nên làm thêm giờ', và tránh đổ một phần lỗi cho người khác.",
    ],
    followUps: [
      {
        question: "Người phỏng vấn hỏi 'sai lầm đó gây thiệt hại bao nhiêu?' thì sao?",
        answer: "Trả lời trung thực bằng con số nếu có (thời gian downtime, số người dùng bị ảnh hưởng, công sức khắc phục). Né tránh hay giảm nhẹ khiến bạn mất điểm hơn là bản thân sai lầm.",
      },
      {
        question: "Bạn đã chia sẻ sai lầm đó với team thế nào?",
        answer: "Kể trong buổi postmortem hay chia sẻ nội bộ, tập trung vào bài học và cải tiến quy trình. Việc chủ động chia sẻ sai lầm cho thấy bạn đóng góp vào văn hóa học hỏi không đổ lỗi.",
      },
      {
        question: "Có sai lầm nào không nên kể không?",
        answer: "Tránh sai lầm liên quan tới đạo đức hay tính chính trực (che giấu lỗi, vi phạm quy định bảo mật cố ý), và sai lầm quá nghiêm trọng mà chưa có bài học rõ ràng. Chọn lỗi về phán đoán hay quy trình có kết thúc tích cực.",
      },
    ],
  },
  {
    id: "behavioral-middle-16",
    level: "middle",
    section: "Sự cố & áp lực",
    topics: ["prioritization", "deadline", "time-management"],
    question: "\"Kể về một lần bạn có quá nhiều việc cùng lúc hoặc deadline rất gấp. Bạn ưu tiên thế nào?\"",
    answer: "Thể hiện cách ưu tiên có lý do (tác động nghiệp vụ, mức khẩn cấp, ai đang bị chặn), minh bạch với các bên liên quan về những gì có thể và không thể làm xong, thương lượng phạm vi thay vì âm thầm làm quá sức hay giảm chất lượng, và kết quả cuối cùng.",
    explanation: [
      "Người phỏng vấn không tìm người hy sinh bản thân làm việc tới 2 giờ sáng, mà tìm người quản lý được kỳ vọng. Câu 'em báo sớm với PM rằng không thể xong cả ba việc, đề xuất làm A và B trước, C dời sang tuần sau' thể hiện sự trưởng thành.",
      "Nêu cách bạn ra quyết định: việc nào nếu chậm sẽ gây hậu quả lớn nhất, việc nào đang chặn người khác, việc nào có thể làm phiên bản đơn giản trước. Cho thấy bạn không chỉ chạy theo người nói to nhất.",
      "Kết thúc bằng bài học: ví dụ bây giờ bạn ước lượng kèm khoảng dự phòng, hoặc báo rủi ro trễ hạn ngay khi thấy thay vì đợi tới hạn chót.",
    ],
    followUps: [
      {
        question: "Bạn dùng khung nào để ưu tiên công việc?",
        answer: "Đánh giá theo tác động và mức khẩn cấp (ma trận Eisenhower), việc nào đang chặn người khác, và chi phí của việc chậm trễ. Nêu cụ thể cách bạn áp dụng trong câu chuyện thay vì chỉ kể tên khung.",
      },
      {
        question: "Nếu hai người quản lý cùng giao việc gấp cho bạn thì sao?",
        answer: "Không tự quyết hộ họ: báo cho cả hai về xung đột, nêu ước lượng và tác động của từng thứ tự ưu tiên, và để họ (hay người quản lý chung) quyết định. Ghi lại thỏa thuận.",
      },
      {
        question: "Có bao giờ bạn làm thêm giờ nhiều để kịp deadline không, và bạn nhìn nhận điều đó thế nào?",
        answer: "Có thể có trong tình huống thật sự đặc biệt, nhưng nên nói rằng làm thêm giờ kéo dài là dấu hiệu kế hoạch hay phạm vi có vấn đề cần sửa. Người phỏng vấn tìm người bền vững, không phải người luôn hy sinh.",
      },
    ],
  },
  {
    id: "behavioral-middle-17",
    level: "middle",
    section: "Sự cố & áp lực",
    topics: ["stuck", "asking-for-help", "problem-solving"],
    question: "\"Bạn làm gì khi bị kẹt với một vấn đề kỹ thuật mà chưa tìm ra hướng giải quyết?\"",
    answer: "Nêu quy trình cụ thể: tự giới hạn thời gian thử (ví dụ 1–2 giờ), thu hẹp vấn đề bằng cách tái hiện tối giản, đọc mã nguồn hay tài liệu và tìm issue đã có, ghi lại những gì đã thử, rồi hỏi người phù hợp kèm đầy đủ ngữ cảnh. Kể một ví dụ thật.",
    explanation: [
      "Người phỏng vấn kiểm tra sự cân bằng: không hỏi ngay mỗi khi gặp khó (thiếu tự lực), cũng không im lặng vật lộn cả tuần (lãng phí thời gian và làm chậm team). Người mới thường mắc lỗi thứ hai nhiều hơn.",
      "Một câu hỏi tốt gồm: mục tiêu, hiện tượng, cách tái hiện, những gì đã thử và kết quả, và giả thuyết hiện tại. Rất thường xuyên, chính việc viết câu hỏi đã giúp bạn tự tìm ra lời giải (rubber duck debugging).",
      "Ví dụ có sức thuyết phục: một lỗi chỉ xảy ra trên production, bạn tái hiện được bằng cách mô phỏng độ trễ mạng, và cuối cùng tìm ra race condition. Nêu cả việc bạn chia sẻ kết quả lại cho team (viết vào wiki), cho thấy tinh thần học hỏi chung.",
    ],
    followUps: [
      {
        question: "Bao lâu thì bạn quyết định nhờ người khác giúp?",
        answer: "Đặt giới hạn thời gian tùy mức độ quan trọng (thường 1–2 giờ cho vấn đề chặn tiến độ), hay khi đã hết hướng thử hợp lý. Nói rõ quy tắc này trong câu trả lời cho thấy bạn quản lý thời gian chủ động.",
      },
      {
        question: "Một câu hỏi tốt khi nhờ giúp đỡ gồm những gì?",
        answer: "Mục tiêu bạn muốn đạt, hiện tượng quan sát được, cách tái hiện, những gì đã thử và kết quả, và giả thuyết hiện tại. Người được hỏi trả lời nhanh hơn nhiều và thấy bạn tôn trọng thời gian của họ.",
      },
      {
        question: "Sau khi giải quyết được, bạn làm gì với kiến thức đó?",
        answer: "Ghi lại vào tài liệu nội bộ hay runbook, thêm test hay cảnh báo nếu phù hợp, và chia sẻ với team. Biến một lần bế tắc thành tài sản chung.",
      },
    ],
  },
  {
    id: "behavioral-senior-04",
    level: "senior",
    section: "Sự cố & áp lực",
    topics: ["incident-command", "postmortem", "blameless"],
    question: "\"Bạn dẫn dắt việc xử lý một sự cố lớn và tổ chức postmortem như thế nào?\"",
    answer: "Trong sự cố: phân vai rõ (người điều phối, người điều tra, người truyền thông), ưu tiên giảm thiểu tác động, cập nhật trạng thái định kỳ cho các bên, ghi lại dòng thời gian. Sau sự cố: postmortem không đổ lỗi, tập trung vào vì sao hệ thống và quy trình cho phép lỗi xảy ra, đưa ra hành động có người chịu trách nhiệm và thời hạn, và theo dõi tới khi hoàn thành.",
    explanation: [
      "Người điều phối (incident commander) không nhất thiết là người giỏi kỹ thuật nhất mà là người giữ trật tự: tránh 10 người cùng thử 10 việc khác nhau mà không ai biết, quyết định khi nào rollback, khi nào cần gọi thêm người.",
      "Blameless không có nghĩa là không có trách nhiệm, mà là thừa nhận con người sẽ mắc lỗi và hệ thống phải chịu được lỗi đó. Câu hỏi 'vì sao một lệnh sai có thể chạy trên production mà không có bước xác nhận' hữu ích hơn nhiều so với 'ai đã chạy lệnh đó'.",
      "Kể một ví dụ cụ thể cho thấy postmortem dẫn tới thay đổi thật: thêm canary deploy, cảnh báo trên SLO, runbook. Và cho thấy bạn đã giúp lan tỏa văn hóa này, ví dụ tổ chức buổi chia sẻ postmortem hằng tháng cho cả phòng.",
    ],
    followUps: [
      {
        question: "Làm sao đảm bảo các hành động sau postmortem thật sự được thực hiện?",
        answer: "Mỗi hành động có người chịu trách nhiệm và thời hạn, được đưa vào backlog với mức ưu tiên rõ ràng, theo dõi trong cuộc họp định kỳ, và có người dẫn dắt nhắc lại các hành động quá hạn. Hành động không ai theo dõi sẽ không bao giờ xong.",
      },
      {
        question: "Phân loại mức độ nghiêm trọng của sự cố dựa trên gì?",
        answer: "Tác động lên người dùng (bao nhiêu người, chức năng nào), tác động tài chính hay pháp lý, và thời gian kéo dài. Mức độ quyết định ai phải tham gia, tần suất cập nhật, và có cần postmortem chính thức không.",
      },
      {
        question: "Blameless có nghĩa là không ai chịu trách nhiệm không?",
        answer: "Không. Blameless nghĩa là tập trung vào vì sao hệ thống và quy trình cho phép lỗi xảy ra, thay vì trừng phạt cá nhân. Mọi người vẫn có trách nhiệm thực hiện các cải tiến, và hành vi cố ý vi phạm vẫn được xử lý riêng.",
      },
    ],
  },
  {
    id: "behavioral-senior-05",
    level: "senior",
    section: "Sự cố & áp lực",
    topics: ["technical-debt", "quality-vs-speed", "trade-off"],
    question: "\"Kể về một lần bạn phải đánh đổi giữa tốc độ giao hàng và chất lượng kỹ thuật. Bạn quản lý nợ kỹ thuật thế nào?\"",
    answer: "Thể hiện việc đánh đổi có chủ đích: hiểu vì sao cần tốc độ (cơ hội thị trường, cam kết với khách hàng), chọn phần nào được phép 'nhanh và tạm' (có thể thay thế dễ dàng) và phần nào không (dữ liệu, bảo mật, API công khai), ghi lại nợ kỹ thuật kèm kế hoạch trả, và thực sự trả nó sau đó.",
    explanation: [
      "Câu trả lời chín chắn không phải 'chất lượng luôn trên hết'. Đôi khi ra mắt nhanh để kiểm chứng ý tưởng mới là đúng. Điều quan trọng là phân biệt được quyết định có thể đảo ngược (chọn thư viện, code nội bộ) với không thể đảo ngược (schema dữ liệu, hợp đồng API, mô hình bảo mật).",
      "Cách quản lý nợ kỹ thuật: lập danh sách nợ kèm tác động (làm chậm tính năng gì, gây bao nhiêu sự cố), dành một tỉ lệ thời gian cố định mỗi sprint, và gắn việc trả nợ với tính năng sắp làm trên cùng phần code đó thay vì một dự án 'refactor' riêng khó được duyệt.",
      "Ví dụ: ra mắt hệ thống tính hoa hồng bằng job batch đơn giản để kịp chương trình đối tác, trong khi giữ nguyên schema dữ liệu chuẩn. Ba tháng sau chuyển sang event-driven khi khối lượng tăng, mà không phải migrate dữ liệu.",
    ],
    followUps: [
      {
        question: "Làm sao thuyết phục product dành thời gian trả nợ kỹ thuật?",
        answer: "Nói bằng tác động nghiệp vụ: nợ này làm mỗi tính năng ở khu vực đó chậm thêm X ngày, gây Y sự cố mỗi quý, ảnh hưởng Z người dùng. Đề xuất trả nợ gắn với tính năng sắp làm trên cùng khu vực thay vì một dự án refactor riêng.",
      },
      {
        question: "Phân biệt nợ kỹ thuật có chủ đích và nợ do làm ẩu thế nào?",
        answer: "Nợ có chủ đích được ghi nhận lúc quyết định, kèm lý do và kế hoạch trả. Nợ do làm ẩu thường được phát hiện sau, không ai ghi nhận. Câu chuyện tốt cho thấy bạn tạo nợ có ý thức và theo dõi nó.",
      },
      {
        question: "Có ví dụ về việc bạn chọn làm nhanh và đó là quyết định đúng không?",
        answer: "Kể một trường hợp ra mắt nhanh để kiểm chứng giả thuyết, phát hiện tính năng không ai dùng và gỡ bỏ, tiết kiệm được công sức làm chỉn chu cho một thứ vô ích. Cho thấy bạn hiểu giá trị của tốc độ học hỏi.",
      },
    ],
  },

  // ---------- 4. Ra quyết định kỹ thuật ----------
  {
    id: "behavioral-middle-18",
    level: "middle",
    section: "Ra quyết định kỹ thuật",
    topics: ["learning", "new-technology"],
    question: "\"Kể về một lần bạn phải học một công nghệ mới trong thời gian ngắn để hoàn thành công việc.\"",
    answer: "Nêu bối cảnh vì sao cần học gấp, chiến lược học có trọng tâm (đọc tài liệu chính thức và các khái niệm cốt lõi trước, làm prototype nhỏ, học từ người đã biết, đọc code mẫu thực tế), cách bạn kiểm soát rủi ro khi còn ít kinh nghiệm (nhờ review, thêm test, triển khai dần), và kết quả.",
    explanation: [
      "Công nghệ thay đổi liên tục, nên khả năng học nhanh quan trọng hơn danh sách công nghệ bạn đang biết. Người phỏng vấn muốn thấy một phương pháp học có hệ thống, không phải 'em lên mạng tìm hiểu'.",
      "Điểm cộng là nhận biết giới hạn của mình: 'em hiểu đủ để triển khai tính năng, nhưng nhờ một người có kinh nghiệm Kafka review cấu hình độ bền của producer, và họ phát hiện em để acks=1'. Học nhanh không đồng nghĩa với tự tin quá mức.",
      "Kết thúc bằng việc bạn chia sẻ lại kiến thức (viết hướng dẫn, demo cho team), cho thấy việc học của bạn mang lại giá trị cho cả nhóm.",
    ],
    followUps: [
      {
        question: "Công nghệ nào gần đây bạn tự học và vì sao?",
        answer: "Kể một ví dụ cụ thể có lý do gắn với công việc hay mục tiêu (ví dụ học OpenTelemetry để chuẩn hóa tracing cho team), cách bạn học, và bạn đã áp dụng vào đâu. Tránh liệt kê nhiều công nghệ mà không có chiều sâu.",
      },
      {
        question: "Làm sao đánh giá một công nghệ mới có nên áp dụng vào production không?",
        answer: "Mức độ trưởng thành và cộng đồng, chi phí vận hành, đội ngũ có năng lực duy trì không, lối thoát nếu không phù hợp, và một thử nghiệm nhỏ có tiêu chí thành công rõ ràng trước khi áp dụng rộng.",
      },
      {
        question: "Bạn xử lý thế nào khi phải làm việc với công nghệ mình không thích?",
        answer: "Tìm hiểu lý do team chọn nó, học để dùng tốt, và nếu có vấn đề thật thì đề xuất thay đổi bằng dữ liệu. Cho thấy bạn đặt mục tiêu của team lên trên sở thích cá nhân.",
      },
    ],
  },
  {
    id: "behavioral-middle-19",
    level: "middle",
    section: "Ra quyết định kỹ thuật",
    topics: ["performance", "impact", "metrics"],
    question: "\"Kể về một lần bạn cải thiện đáng kể hiệu năng hoặc độ ổn định của hệ thống.\"",
    answer: "Nêu vấn đề kèm số liệu ban đầu và tác động tới người dùng hay chi phí, cách bạn đo để tìm điểm nghẽn thật (profiling, tracing, EXPLAIN), giải pháp và các phương án đã cân nhắc, cách triển khai an toàn, và kết quả đo được sau thay đổi.",
    explanation: [
      "Từ khóa là đo lường. Câu chuyện mạnh nhất có số liệu trước và sau: 'p99 giảm từ 1,2s xuống 180ms', 'chi phí hạ tầng giảm 35%', 'sự cố liên quan giảm từ 4 xuống 0 lần mỗi quý'. Không có số thì người nghe khó đánh giá tầm quan trọng.",
      "Nêu cả việc bạn chọn không làm gì: ví dụ đã cân nhắc thêm cache nhưng thấy vấn đề thật là query thiếu index, nên sửa tận gốc đơn giản hơn. Điều đó cho thấy tư duy dựa trên dữ liệu.",
      "Người phỏng vấn kỹ thuật sẽ hỏi sâu vào chi tiết, nên hãy chọn một trường hợp bạn hiểu rõ tới mức giải thích được cơ chế bên dưới (vì sao index đó giúp được, vì sao GC pause giảm).",
    ],
    followUps: [
      {
        question: "Làm sao chắc chắn cải thiện đến từ thay đổi của bạn chứ không phải yếu tố khác?",
        answer: "Đo trước và sau trong điều kiện tương đương (cùng tải, cùng thời điểm trong tuần), triển khai dần (canary) để so sánh song song, và loại trừ các thay đổi khác cùng thời điểm. Người phỏng vấn kỹ thuật đánh giá cao sự cẩn thận này.",
      },
      {
        question: "Có tối ưu nào bạn làm mà không đem lại kết quả không?",
        answer: "Kể ngắn một lần như vậy và bài học: tối ưu phần không phải nút cổ chai, hay cải thiện microbenchmark nhưng không ảnh hưởng latency thực tế. Cho thấy bạn rút kinh nghiệm để đo trước khi tối ưu.",
      },
      {
        question: "Bạn chọn chỉ số nào để đo thành công?",
        answer: "Chỉ số người dùng hay nghiệp vụ cảm nhận được (latency p95 hay p99 của endpoint quan trọng, tỉ lệ lỗi, chi phí mỗi tháng), không chỉ chỉ số nội bộ như CPU. Nêu rõ vì sao chỉ số đó quan trọng.",
      },
    ],
  },
  {
    id: "behavioral-middle-20",
    level: "middle",
    section: "Ra quyết định kỹ thuật",
    topics: ["wrong-decision", "reflection"],
    question: "\"Kể về một quyết định kỹ thuật mà sau này bạn thấy là sai. Bạn đã làm gì?\"",
    answer: "Chọn một quyết định có lý do hợp lý ở thời điểm đó nhưng tỏ ra sai khi bối cảnh thay đổi hoặc khi có thêm thông tin. Giải thích vì sao bạn đã chọn như vậy, dấu hiệu nào cho thấy nó sai, cách bạn sửa (chi phí, cách chuyển đổi), và bài học về cách ra quyết định.",
    explanation: [
      "Khác với câu hỏi về sai lầm vận hành, câu này kiểm tra tư duy thiết kế và khả năng thay đổi quan điểm khi có bằng chứng mới. Kỹ sư giỏi không phải người không bao giờ sai mà là người nhận ra sớm và sửa với chi phí thấp.",
      "Ví dụ: chọn NoSQL cho dữ liệu mà về sau cần transaction và truy vấn quan hệ phức tạp, hoặc tách microservice quá sớm. Bài học kiểu 'giờ em viết tài liệu thiết kế có mục điều kiện để xem xét lại quyết định này' cho thấy sự trưởng thành.",
      "Tránh đổ lỗi cho yêu cầu thay đổi mà không thừa nhận phần mình. Thay vào đó, nói rõ điều bạn đã có thể làm khác, như hỏi thêm về hướng phát triển của sản phẩm, hoặc thiết kế để dễ thay đổi hơn.",
    ],
    followUps: [
      {
        question: "Bạn phát hiện quyết định đó sai bằng tín hiệu gì?",
        answer: "Ví dụ chi phí thay đổi tăng dần (mỗi tính năng mới đều phải lách quanh thiết kế), sự cố lặp lại cùng một kiểu, hay giả định ban đầu về tải hoặc nghiệp vụ không còn đúng. Nhận ra tín hiệu sớm là kỹ năng quan trọng.",
      },
      {
        question: "Làm sao để sau này dễ thay đổi khi quyết định sai?",
        answer: "Ghi lại quyết định và điều kiện để xem lại (ADR), cô lập lựa chọn công nghệ sau một lớp trừu tượng ở ranh giới, và ưu tiên quyết định có thể đảo ngược khi chưa chắc chắn.",
      },
      {
        question: "Bạn đã thuyết phục team thay đổi quyết định cũ như thế nào?",
        answer: "Trình bày dữ liệu về chi phí hiện tại, đề xuất kế hoạch chuyển đổi dần có thể dừng giữa chừng, và thừa nhận vai trò của mình trong quyết định ban đầu nếu có. Không biến cuộc thảo luận thành chỉ trích người đã quyết định.",
      },
    ],
  },
  {
    id: "behavioral-middle-21",
    level: "middle",
    section: "Ra quyết định kỹ thuật",
    topics: ["ownership", "initiative", "automation"],
    question: "\"Kể về một lần bạn chủ động cải thiện một việc không ai giao cho bạn.\"",
    answer: "Kể về một vấn đề bạn tự phát hiện (quy trình thủ công tốn thời gian, cảnh báo nhiễu, tài liệu thiếu, build chậm), cách bạn đánh giá rằng nó đáng làm (tốn bao nhiêu giờ mỗi tuần, gây bao nhiêu lỗi), cách bạn sắp xếp thời gian mà không ảnh hưởng việc chính, và tác động đo được.",
    explanation: [
      "Câu hỏi này tìm tinh thần chủ động (ownership): coi sản phẩm và team như của mình, không chỉ làm theo ticket. Đây là tiêu chí được hầu hết các công ty đánh giá cao, đặc biệt các công ty nhỏ và đang phát triển nhanh.",
      "Ví dụ tốt: tự động hóa việc tạo môi trường test từ nửa ngày xuống 10 phút, giảm cảnh báo nhiễu từ 50 xuống 5 mỗi tuần để người trực tập trung vào cảnh báo thật, viết script kiểm tra migration trước khi deploy.",
      "Nêu việc bạn trao đổi với lead hoặc team trước khi làm thay vì tự ý làm, để thấy bạn chủ động nhưng vẫn phối hợp. Và việc bạn biến cải tiến thành thứ cả team dùng được lâu dài (có tài liệu, có người tiếp quản).",
    ],
    followUps: [
      {
        question: "Làm sao cân bằng giữa việc cải tiến chủ động và việc được giao?",
        answer: "Đảm bảo việc chính vẫn đúng hạn, trao đổi với lead về giá trị của cải tiến để được dành thời gian chính thức, và bắt đầu bằng phiên bản nhỏ chứng minh giá trị trước khi đầu tư nhiều hơn.",
      },
      {
        question: "Nếu lead không đồng ý cho bạn làm cải tiến đó thì sao?",
        answer: "Hỏi lý do (có thể có ưu tiên bạn chưa biết), điều chỉnh đề xuất cho phù hợp hơn, hay ghi lại vào backlog kèm dữ liệu để xem xét sau. Không tự ý làm trái với ưu tiên của team.",
      },
      {
        question: "Ownership khác với làm hết mọi thứ một mình thế nào?",
        answer: "Ownership là chịu trách nhiệm tới kết quả cuối cùng, bao gồm việc kéo người khác vào khi cần, chuyển giao kiến thức, và đảm bảo cải tiến bền vững sau khi bạn không còn trực tiếp làm. Ôm hết mọi thứ tạo ra điểm lỗi duy nhất là chính bạn.",
      },
    ],
  },
  {
    id: "behavioral-middle-28",
    level: "middle",
    section: "Ra quyết định kỹ thuật",
    topics: ["estimation", "planning", "communication"],
    question: "\"Kể về một lần ước lượng của bạn sai lệch nhiều. Bây giờ bạn ước lượng công việc như thế nào?\"",
    answer: "Kể thật về một lần trễ hạn: ước lượng ban đầu, thực tế, nguyên nhân (phần chưa biết, phụ thuộc team khác, đánh giá thấp kiểm thử và triển khai, phạm vi thay đổi), và cách bạn xử lý khi phát hiện. Sau đó nêu phương pháp hiện tại: chia nhỏ công việc, ước lượng theo khoảng thay vì một con số, làm spike cho phần chưa rõ, tính cả thời gian review, test, deploy và dự phòng, và cập nhật ước lượng sớm khi có thông tin mới.",
    explanation: [
      "Gần như ai cũng từng ước lượng sai. Người phỏng vấn muốn thấy bạn học được gì và cách bạn quản lý kỳ vọng. Câu chuyện mạnh nhất có phần 'em phát hiện ở tuần thứ hai và báo ngay kèm các phương án' thay vì 'em báo vào ngày cuối'.",
      "Các nguồn sai lệch phổ biến: chỉ ước lượng phần code mà quên test, review, tài liệu, triển khai, theo dõi sau phát hành. Phụ thuộc vào team khác hay hệ thống ngoài. Chuyển đổi dữ liệu. Thời gian bị gián đoạn bởi việc khác (sự cố, họp). Biết các nguồn này và tính chúng vào ước lượng là dấu hiệu trưởng thành.",
      "Ước lượng theo khoảng ('3 đến 5 ngày, chắc chắn hơn sau khi em xem xong phần tích hợp vào thứ Ba') truyền đạt độ bất định một cách trung thực, giúp người lập kế hoạch ra quyết định tốt hơn so với một con số giả chính xác.",
    ],
    followUps: [
      {
        question: "Bị ép đưa ra con số ngay trong cuộc họp thì làm gì?",
        answer: "Đưa ra khoảng ước lượng thô kèm mức độ tin cậy và các giả định, rồi hẹn thời điểm đưa ước lượng chính xác hơn sau khi tìm hiểu. Không đưa con số chắc chắn cho việc bạn chưa hiểu rõ.",
      },
      {
        question: "Story point có tốt hơn ước lượng theo thời gian không?",
        answer: "Story point đo độ phức tạp tương đối và tránh việc bị hiểu là cam kết theo ngày, hữu ích cho lập kế hoạch nhóm theo tốc độ lịch sử. Nhưng với các bên liên quan bên ngoài, cuối cùng vẫn cần quy đổi ra thời gian. Phương pháp nào cũng cần nêu rõ độ bất định.",
      },
      {
        question: "Làm sao để ước lượng của team chính xác dần theo thời gian?",
        answer: "So sánh ước lượng với thực tế sau mỗi công việc, tìm hiểu nguyên nhân chênh lệch lớn, điều chỉnh cách ước lượng (thêm hạng mục hay bị quên), và giữ công việc nhỏ để sai số mỗi phần nhỏ.",
      },
    ],
  },
  {
    id: "behavioral-senior-06",
    level: "senior",
    section: "Ra quyết định kỹ thuật",
    topics: ["system-design", "deep-dive", "architecture"],
    question: "\"Mô tả hệ thống phức tạp nhất bạn từng thiết kế hoặc chịu trách nhiệm chính.\"",
    answer: "Trình bày như một bài system design có thật: yêu cầu và quy mô, kiến trúc, các quyết định quan trọng với trade-off và phương án bị loại, cách bạn xử lý tính đúng đắn và lỗi (idempotency, retry, nhất quán), vận hành (giám sát, deploy, sự cố đã gặp), kết quả và những gì sẽ làm khác.",
    explanation: [
      "Đây là câu hỏi giao thoa giữa behavioral và kỹ thuật, dùng để đánh giá cấp độ thực sự. Người phỏng vấn sẽ hỏi sâu vào những chỗ khó nhất. Nếu bạn chỉ nắm phần của mình mà không hiểu toàn hệ thống, điều đó sẽ lộ ra.",
      "Độ phức tạp không nằm ở số lượng công nghệ mà ở bản chất bài toán: tính nhất quán dữ liệu giữa nhiều hệ thống, xử lý tải đột biến, migrate không downtime, yêu cầu tuân thủ. Hãy nhấn vào phần khó đó và cách bạn đã giải quyết.",
      "Chuẩn bị sơ đồ có thể vẽ lại trong 2 phút, các con số chính, và ít nhất một sự cố thật. Rõ ràng về phạm vi của bạn ('em thiết kế phần đối soát và dẫn dắt 3 người làm phần đó, phần ingest do team khác làm') giúp câu trả lời đáng tin hơn.",
    ],
    followUps: [
      {
        question: "Người phỏng vấn yêu cầu vẽ lại kiến trúc và hỏi về một thành phần bạn không trực tiếp làm thì sao?",
        answer: "Nói rõ phạm vi của bạn, rồi giải thích những gì bạn hiểu về thành phần đó ở mức tương tác và giao diện. Thừa nhận chỗ không chắc tốt hơn là đoán sai chi tiết.",
      },
      {
        question: "Hệ thống đó có sự cố nào đáng nhớ không?",
        answer: "Luôn chuẩn bị ít nhất một sự cố thật: nguyên nhân, cách phát hiện, cách khắc phục, và thay đổi kiến trúc sau đó. Hệ thống phức tạp nào cũng có sự cố, và không có câu chuyện nào thì có vẻ bạn không ở gần phần vận hành.",
      },
      {
        question: "Nếu được làm lại từ đầu với hiểu biết hiện tại, bạn thay đổi gì?",
        answer: "Nêu một hai thay đổi cụ thể kèm lý do (ranh giới service khác, kho dữ liệu khác, thiết kế idempotency từ đầu), và giải thích vì sao lúc đó đã chọn khác (thiếu thông tin, ràng buộc thời gian). Cho thấy khả năng tự phản tư.",
      },
    ],
  },
  {
    id: "behavioral-senior-07",
    level: "senior",
    section: "Ra quyết định kỹ thuật",
    topics: ["rfc", "technical-leadership", "consensus"],
    question: "\"Kể về một lần bạn đề xuất và thuyết phục team thay đổi kiến trúc hoặc công nghệ lớn.\"",
    answer: "Trình bày quy trình: xác định vấn đề bằng dữ liệu, viết tài liệu đề xuất (RFC) gồm bối cảnh, các phương án, trade-off, kế hoạch chuyển đổi và rủi ro, thu thập góp ý và điều chỉnh, làm proof of concept, triển khai dần có thể dừng hoặc rollback, và đo kết quả so với mục tiêu ban đầu.",
    explanation: [
      "Người phỏng vấn đánh giá việc bạn ra quyết định lớn một cách có trách nhiệm: không chạy theo công nghệ mới vì thích, tính tới chi phí chuyển đổi và vận hành, kéo được mọi người cùng tham gia thay vì áp đặt.",
      "Nêu các phản đối đã gặp và bạn xử lý chúng thế nào. Ví dụ: lo ngại về năng lực vận hành Kafka được giải quyết bằng dùng dịch vụ managed và đào tạo, lo ngại về rủi ro migrate được giải quyết bằng chạy song song hai hệ thống và so sánh kết quả.",
      "Câu chuyện có sức nặng nhất khi có cả kết quả tốt lẫn bài học: 'chuyển đổi mất 5 tháng thay vì 3 như kế hoạch, vì em đánh giá thấp số lượng consumer phụ thuộc vào API cũ; lần sau em sẽ khảo sát mức sử dụng trước khi ước lượng'.",
    ],
    followUps: [
      {
        question: "Làm sao đo được thành công của một thay đổi kiến trúc lớn?",
        answer: "Đặt chỉ số trước khi bắt đầu, gắn với vấn đề ban đầu (thời gian deploy, số sự cố, latency, chi phí, thời gian onboarding), đo định kỳ trong quá trình chuyển đổi, và đánh giá lại sau khi hoàn thành.",
      },
      {
        question: "Có lúc nào bạn phải dừng hay quay lại giữa chừng một thay đổi lớn không?",
        answer: "Câu chuyện về việc dừng đúng lúc (khi chi phí vượt xa lợi ích, hay ưu tiên kinh doanh thay đổi) cho thấy phán đoán tốt. Nêu cách bạn đã thiết kế để có thể dừng giữa chừng mà không để hệ thống ở trạng thái dở dang.",
      },
      {
        question: "Bạn xử lý những người phản đối mạnh mẽ nhất thế nào?",
        answer: "Mời họ tham gia sớm, coi phản đối của họ là nguồn thông tin về rủi ro, giao cho họ đánh giá phần họ lo ngại nhất, và cập nhật đề xuất theo góp ý. Người phản đối được lắng nghe thường trở thành người ủng hộ.",
      },
    ],
  },
  {
    id: "behavioral-senior-08",
    level: "senior",
    section: "Ra quyết định kỹ thuật",
    topics: ["build-vs-buy", "decision-making", "cost"],
    question: "\"Bạn đã từng phải quyết định tự xây dựng hay dùng giải pháp có sẵn (build vs buy)? Bạn cân nhắc thế nào?\"",
    answer: "Nêu các tiêu chí: đây có phải năng lực cốt lõi tạo khác biệt cho sản phẩm không, tổng chi phí sở hữu (gồm thời gian kỹ sư phát triển và vận hành lâu dài, không chỉ giá license), mức độ phù hợp với yêu cầu, rủi ro phụ thuộc nhà cung cấp, bảo mật và tuân thủ, và thời gian ra mắt. Kể một quyết định cụ thể cùng kết quả.",
    explanation: [
      "Kỹ sư thường đánh giá thấp chi phí tự xây: phiên bản đầu tiên chỉ chiếm khoảng 20% công sức, phần còn lại là bảo trì, xử lý trường hợp biên, vận hành và on-call trong nhiều năm. Ngược lại, mua ngoài cũng có chi phí ẩn: tích hợp, giới hạn tùy biến, giá tăng khi quy mô lớn, và khó rời đi.",
      "Nguyên tắc phổ biến: mua hoặc dùng mã nguồn mở cho những gì không phải lợi thế cạnh tranh (xác thực, gửi email, giám sát, hàng đợi), tự xây những gì tạo khác biệt cho sản phẩm. Thiết kế lớp trừu tượng ở ranh giới để giảm phụ thuộc vào nhà cung cấp.",
      "Ví dụ: chọn dịch vụ quản lý feature flag có sẵn thay vì tự viết, vì chi phí một năm thấp hơn hai tuần công kỹ sư, trong khi tự xây hệ thống định giá vì đó là lõi kinh doanh. Nêu cả cách bạn xem lại quyết định khi quy mô thay đổi.",
    ],
    followUps: [
      {
        question: "Tính tổng chi phí sở hữu (TCO) của việc tự xây gồm những gì?",
        answer: "Thời gian phát triển ban đầu, bảo trì và nâng cấp hằng năm, vận hành và on-call, hạ tầng, tài liệu và đào tạo, chi phí cơ hội (những gì team không làm được vì bận việc này), và rủi ro khi người xây rời đi.",
      },
      {
        question: "Đã chọn mua giải pháp, sau này giá tăng hay nhà cung cấp gặp vấn đề thì sao?",
        answer: "Thiết kế lớp trừu tượng ở ranh giới tích hợp để có thể thay nhà cung cấp, theo dõi chi phí theo mức sử dụng, đàm phán hợp đồng có điều khoản về giá, và đánh giá lại định kỳ.",
      },
      {
        question: "Mã nguồn mở có phải là 'miễn phí' không?",
        answer: "Không: vẫn tốn công vận hành, nâng cấp, vá bảo mật, và có thể phải tự sửa lỗi. Còn có rủi ro dự án ngừng phát triển hay đổi giấy phép. Đánh giá sức khỏe của dự án và năng lực vận hành của team.",
      },
    ],
  },
  {
    id: "behavioral-senior-09",
    level: "senior",
    section: "Ra quyết định kỹ thuật",
    topics: ["saying-no", "scope", "product-sense"],
    question: "\"Kể về một lần bạn thuyết phục được team hoặc product bỏ hay thu nhỏ một tính năng.\"",
    answer: "Thể hiện tư duy sản phẩm: hiểu vấn đề người dùng thật sự cần giải quyết, chỉ ra chi phí (phát triển, vận hành, độ phức tạp lâu dài) so với giá trị, đề xuất cách đạt mục tiêu đơn giản hơn, và kết quả cho thấy quyết định đó đúng.",
    explanation: [
      "Senior engineer có giá trị không chỉ ở việc xây đúng cách mà còn ở việc xây đúng thứ. Mỗi tính năng thêm vào là chi phí bảo trì vĩnh viễn. Nói 'không' đúng lúc, với lý lẽ, là đóng góp lớn.",
      "Ví dụ: yêu cầu 'báo cáo realtime' hóa ra chỉ cần cập nhật mỗi giờ, nên tránh được một pipeline streaming phức tạp. Hoặc thay vì xây hệ thống phân quyền chi tiết, ban đầu chỉ cần ba vai trò cố định, đủ cho 95% khách hàng.",
      "Cách thể hiện: không phải từ chối mà là đặt câu hỏi và đưa phương án. 'Mục tiêu là gì? Có cách nào kiểm chứng giá trị trước khi đầu tư lớn không?' Kết quả tốt nhất là cả product và engineering đều thấy mình thắng.",
    ],
    followUps: [
      {
        question: "Làm sao nói 'không' mà vẫn giữ quan hệ tốt với product?",
        answer: "Không nói 'không' trực tiếp mà hỏi về mục tiêu, đưa ra phương án đạt mục tiêu với chi phí thấp hơn, và cho thấy bạn cùng phe với họ. Theo dõi kết quả sau đó để xây dựng niềm tin cho lần sau.",
      },
      {
        question: "Bạn đo giá trị của một tính năng sau khi ra mắt thế nào?",
        answer: "Đặt chỉ số thành công trước khi làm (tỉ lệ sử dụng, chuyển đổi, giảm ticket hỗ trợ), gắn instrumentation từ đầu, xem lại sau vài tuần, và sẵn sàng gỡ bỏ tính năng không ai dùng để giảm chi phí bảo trì.",
      },
      {
        question: "Kỹ sư backend cần hiểu sản phẩm tới mức nào?",
        answer: "Đủ để hiểu người dùng là ai, vấn đề họ gặp, và chỉ số kinh doanh quan trọng. Từ đó đưa ra lựa chọn kỹ thuật phù hợp và đề xuất phương án đơn giản hơn. Ở cấp senior, tư duy sản phẩm là kỳ vọng chứ không phải điểm cộng.",
      },
    ],
  },
  {
    id: "behavioral-senior-14",
    level: "senior",
    section: "Ra quyết định kỹ thuật",
    topics: ["decision-making", "uncertainty", "risk"],
    question: "\"Kể về một quyết định quan trọng bạn phải đưa ra khi thông tin chưa đầy đủ và không thể chờ thêm.\" Làm sao để quyết định tốt trong điều kiện bất định?",
    answer: "Mô tả tình huống và vì sao không thể chờ (sự cố đang diễn ra, cơ hội kinh doanh có thời hạn), thông tin nào có và thiếu gì, các phương án và rủi ro của từng phương án, cách bạn quyết định (ưu tiên phương án đảo ngược được, giới hạn thiệt hại, đặt điểm kiểm tra để xem lại), và kết quả. Điều người phỏng vấn tìm là quá trình ra quyết định có lý lẽ, không phải kết quả may mắn.",
    explanation: [
      "Phân biệt quyết định có thể đảo ngược (cửa hai chiều) với không thể đảo ngược (cửa một chiều). Với cửa hai chiều, quyết định nhanh với khoảng 70% thông tin rồi điều chỉnh. Với cửa một chiều (xóa dữ liệu, cam kết hợp đồng, thay đổi API công khai), đáng đầu tư thêm thời gian thu thập thông tin.",
      "Kỹ thuật giảm rủi ro khi bất định: chọn phương án giới hạn được thiệt hại tối đa (rollback được, áp dụng cho một phần người dùng trước), đặt chỉ số và thời điểm để đánh giá lại, nói rõ giả định với các bên liên quan, và ghi lại quyết định cùng lý do lúc đó.",
      "Ví dụ: trong sự cố, database chính có dấu hiệu hỏng, chưa chắc nguyên nhân. Bạn quyết định failover sang replica (chấp nhận mất vài giây dữ liệu) vì rủi ro mất toàn bộ dịch vụ lớn hơn, đồng thời giữ lại primary cũ để điều tra và đối soát dữ liệu sau đó.",
    ],
    followUps: [
      {
        question: "Nếu quyết định đó hóa ra sai thì bạn đánh giá lại thế nào?",
        answer: "Tách chất lượng quyết định khỏi kết quả: với thông tin có lúc đó, quyết định có hợp lý không? Nếu hợp lý mà kết quả xấu do yếu tố không biết trước, đó là rủi ro chấp nhận được. Nếu bỏ qua tín hiệu có sẵn, đó là bài học cho quy trình.",
      },
      {
        question: "Làm sao để các bên liên quan chấp nhận một quyết định dựa trên thông tin chưa đầy đủ?",
        answer: "Minh bạch về những gì chưa biết và rủi ro, giải thích vì sao chờ thêm còn tệ hơn, nêu kế hoạch theo dõi và điều kiện để thay đổi hướng. Người ta chấp nhận rủi ro dễ hơn khi thấy nó được quản lý.",
      },
      {
        question: "Khi nào bạn quyết định một mình, khi nào cần đồng thuận?",
        answer: "Quyết định khẩn cấp trong phạm vi trách nhiệm của bạn (sự cố) thì quyết định và báo cáo ngay. Quyết định ảnh hưởng rộng, khó đảo ngược, hay ngoài phạm vi của bạn thì cần tham vấn và người có thẩm quyền phê duyệt.",
      },
    ],
  },

  // ---------- 5. Lãnh đạo & mentoring ----------
  {
    id: "behavioral-middle-22",
    level: "middle",
    section: "Lãnh đạo & mentoring",
    topics: ["onboarding", "helping-others"],
    question: "\"Kể về một lần bạn giúp một thành viên mới hòa nhập hoặc giúp đồng nghiệp vượt qua khó khăn.\"",
    answer: "Nêu tình huống cụ thể, cách bạn xác định người đó cần gì (kiến thức hệ thống, ngữ cảnh nghiệp vụ, tự tin), những gì bạn đã làm (pair programming, chọn việc khởi đầu phù hợp, giải thích lý do đằng sau thay vì chỉ đưa đáp án), và kết quả cho người đó và cho team.",
    explanation: [
      "Kể cả ở cấp middle, khả năng giúp người khác là tín hiệu sẵn sàng lên senior. Người phỏng vấn tìm sự hào phóng về kiến thức và kiên nhẫn, không phải người giữ kiến thức cho riêng mình.",
      "Chi tiết thuyết phục: tạo tài liệu onboarding vì thấy người mới cứ hỏi cùng một câu, chọn một bug nhỏ chạm qua nhiều lớp hệ thống làm nhiệm vụ đầu tiên, review code kèm giải thích và link tài liệu thay vì chỉ ghi 'sửa lại'.",
      "Kết quả đo được: người mới tự deploy được trong tuần đầu thay vì tuần thứ ba, tài liệu được người mới tiếp theo dùng và cập nhật. Điều đó cho thấy tác động lâu dài chứ không chỉ một lần giúp đỡ.",
    ],
    followUps: [
      {
        question: "Tài liệu onboarding tốt cho backend gồm những gì?",
        answer: "Sơ đồ kiến trúc tổng thể, cách chạy hệ thống ở máy local, quy trình deploy và on-call, các khái niệm nghiệp vụ chính, nơi tìm log và dashboard, và danh sách việc khởi đầu phù hợp. Người mới cập nhật lại tài liệu khi thấy chỗ lỗi thời.",
      },
      {
        question: "Giúp đỡ người khác làm chậm việc của bạn thì cân bằng thế nào?",
        answer: "Đặt khung giờ cố định để hỗ trợ, khuyến khích người mới tự tìm hiểu trước khi hỏi kèm ngữ cảnh, và biến các câu trả lời lặp lại thành tài liệu. Về lâu dài, đầu tư vào người khác giúp cả team nhanh hơn.",
      },
      {
        question: "Bạn biết người mới đã thật sự hiểu bằng cách nào?",
        answer: "Nhờ họ giải thích lại hay tự làm một việc tương tự, review code của họ, và hỏi họ sẽ làm gì trong một tình huống khác. Không chỉ dựa vào câu 'em hiểu rồi'.",
      },
    ],
  },
  {
    id: "behavioral-senior-10",
    level: "senior",
    section: "Lãnh đạo & mentoring",
    topics: ["mentoring", "growth", "delegation"],
    question: "\"Bạn mentoring một kỹ sư ít kinh nghiệm hơn như thế nào? Kể một trường hợp cụ thể.\"",
    answer: "Thể hiện cách tiếp cận phù hợp với từng người: hiểu mục tiêu và điểm yếu của họ, giao việc thử thách vừa sức kèm hỗ trợ giảm dần, hỏi để họ tự tìm ra thay vì đưa ngay lời giải, feedback thường xuyên và cụ thể, tạo cơ hội để họ được ghi nhận, và đo sự tiến bộ của họ.",
    explanation: [
      "Senior mentoring tốt nhân năng lực của cả team. Người phỏng vấn tìm: bạn có kiên nhẫn để người khác làm chậm hơn mình lúc đầu không, có biết giao việc thực sự (kể cả việc quan trọng) không, và có quan tâm tới sự phát triển dài hạn của người khác không.",
      "Ví dụ: một junior ngại tham gia thảo luận thiết kế. Bạn giao họ viết một phần nhỏ trong tài liệu thiết kế, review trước buổi họp, để họ trình bày phần đó. Sau một quý, họ tự viết tài liệu thiết kế cho một tính năng.",
      "Nêu cả khó khăn: có người tiến bộ chậm, có lúc bạn phải điều chỉnh cách làm (người này cần hướng dẫn rõ ràng hơn, người kia cần tự do hơn). Điều đó cho thấy bạn mentoring một cách có suy nghĩ chứ không theo một khuôn mẫu.",
    ],
    followUps: [
      {
        question: "Mentoring khác coaching thế nào?",
        answer: "Mentoring là chia sẻ kinh nghiệm và lời khuyên dựa trên những gì bạn đã trải qua. Coaching là đặt câu hỏi để người kia tự tìm ra hướng đi. Mentor tốt biết khi nào nên chỉ đường, khi nào nên hỏi để họ tự suy nghĩ.",
      },
      {
        question: "Bạn giao việc quan trọng cho người ít kinh nghiệm thế nào mà vẫn kiểm soát rủi ro?",
        answer: "Chia nhỏ, thống nhất trước thiết kế, có các điểm kiểm tra định kỳ, review kỹ phần rủi ro, và sẵn sàng hỗ trợ khi họ gặp khó. Mức độ hướng dẫn giảm dần khi họ chứng minh được năng lực.",
      },
      {
        question: "Một người bạn mentoring không tiến bộ thì xử lý thế nào?",
        answer: "Tìm hiểu nguyên nhân (thiếu kiến thức nền, thiếu động lực, vấn đề cá nhân, việc không phù hợp), điều chỉnh cách hỗ trợ, đặt mục tiêu cụ thể có thời hạn, và trao đổi với người quản lý của họ nếu cần thay đổi lớn hơn.",
      },
    ],
  },
  {
    id: "behavioral-senior-11",
    level: "senior",
    section: "Lãnh đạo & mentoring",
    topics: ["engineering-quality", "standards", "culture"],
    question: "\"Kể về một lần bạn nâng chuẩn chất lượng kỹ thuật của cả team (testing, code review, vận hành).\"",
    answer: "Nêu vấn đề chất lượng kèm bằng chứng (sự cố lặp lại, lỗi lọt ra production, review chậm), giải pháp mang tính hệ thống thay vì kêu gọi 'cẩn thận hơn' (tự động hóa kiểm tra trong CI, mẫu tài liệu, checklist, công cụ), cách bạn tạo đồng thuận và áp dụng dần, và số liệu cải thiện.",
    explanation: [
      "Thay đổi văn hóa khó hơn thay đổi code. Người phỏng vấn đánh giá bạn có biến chuẩn mực thành thứ dễ làm theo và được tự động kiểm tra hay không, vì quy định chỉ nằm trên giấy sẽ không được tuân thủ.",
      "Ví dụ: sau ba sự cố liên quan tới migration, bạn thêm bước kiểm tra tự động phát hiện thao tác khóa bảng trong CI, viết hướng dẫn migration an toàn, và review các PR migration trong tháng đầu. Kết quả là không còn sự cố loại này trong nửa năm.",
      "Thể hiện sự cân bằng: không áp đặt quy trình nặng nề làm chậm team, mà chọn vài thực hành có tác động lớn nhất. Và lắng nghe phản hồi để điều chỉnh, ví dụ bỏ một bước kiểm tra gây nhiều cảnh báo sai.",
    ],
    followUps: [
      {
        question: "Làm sao áp dụng tiêu chuẩn mới mà không làm chậm team?",
        answer: "Tự động hóa phần kiểm tra để không tốn công thủ công, áp dụng cho code mới trước rồi mới tới code cũ, đo tác động lên tốc độ, và bỏ những quy tắc gây nhiều phiền toái mà ít giá trị.",
      },
      {
        question: "Code review hiệu quả trong team nên có những quy ước gì?",
        answer: "PR nhỏ, mô tả rõ mục đích và cách kiểm chứng, kỳ vọng thời gian phản hồi, phân biệt góp ý bắt buộc với gợi ý (nit), tự động hóa phần style, và review tập trung vào thiết kế, tính đúng và rủi ro.",
      },
      {
        question: "Đo chất lượng kỹ thuật của team bằng gì?",
        answer: "Tỉ lệ thay đổi gây sự cố, thời gian khôi phục, tần suất deploy, thời gian từ commit tới production (các chỉ số DORA), cùng số bug lọt ra production và thời gian review. Dùng để cải thiện quy trình chứ không để đánh giá cá nhân.",
      },
    ],
  },
  {
    id: "behavioral-senior-12",
    level: "senior",
    section: "Lãnh đạo & mentoring",
    topics: ["project-leadership", "planning", "risk-management"],
    question: "\"Kể về một dự án bạn dẫn dắt từ đầu tới cuối. Bạn lập kế hoạch và quản lý rủi ro thế nào?\"",
    answer: "Trình bày các giai đoạn: làm rõ mục tiêu và tiêu chí thành công, chia nhỏ công việc theo các mốc giao được giá trị sớm, xác định rủi ro lớn nhất và giải quyết chúng trước (spike, prototype), phân công dựa trên năng lực và cơ hội phát triển của từng người, cập nhật tiến độ minh bạch, và xử lý khi kế hoạch thay đổi.",
    explanation: [
      "Điểm khác biệt của câu trả lời tốt: làm phần rủi ro nhất trước tiên thay vì phần dễ nhất, có kế hoạch rollback và triển khai theo giai đoạn, và báo sớm khi có nguy cơ trễ kèm phương án (cắt phạm vi, thêm người, dời ngày).",
      "Nêu các con số: quy mô (bao nhiêu người, bao lâu), mức độ chính xác của ước lượng ban đầu, và kết quả so với mục tiêu. Nếu dự án trễ hạn, hãy nói thật và giải thích cách bạn quản lý tình huống. Điều đó vẫn có thể là một câu chuyện tốt.",
      "Bài học cuối cùng cho thấy sự tiến bộ: 'giờ em luôn có một mốc kiểm tra tích hợp với hệ thống phụ thuộc trong tuần thứ hai', hoặc 'em dành 20% thời gian dự phòng cho các phần phụ thuộc team khác'.",
    ],
    followUps: [
      {
        question: "Ước lượng cho dự án lớn nhiều phần chưa rõ thế nào?",
        answer: "Chia nhỏ tới mức ước lượng được, ước lượng theo khoảng (khả quan, bình thường, bi quan), làm spike cho phần rủi ro trước khi cam kết, và cập nhật ước lượng khi có thêm thông tin thay vì giữ con số ban đầu.",
      },
      {
        question: "Phát hiện dự án sẽ trễ thì báo lúc nào và báo thế nào?",
        answer: "Báo ngay khi thấy rủi ro, không chờ sát hạn. Kèm nguyên nhân, mức độ trễ ước lượng, và các phương án (cắt phạm vi, dời ngày, thêm nguồn lực cho phần cụ thể) để người ra quyết định có lựa chọn.",
      },
      {
        question: "Làm sao giữ cho các bên liên quan luôn nắm được tiến độ?",
        answer: "Cập nhật định kỳ ngắn gọn theo mốc và rủi ro, demo thường xuyên phần đã xong, và một tài liệu dự án duy nhất làm nguồn thông tin. Không để ai bất ngờ về trạng thái dự án.",
      },
    ],
  },
  {
    id: "behavioral-senior-13",
    level: "senior",
    section: "Lãnh đạo & mentoring",
    topics: ["difficult-colleague", "conflict-resolution", "team-health"],
    question: "\"Kể về một lần trong team có xung đột kéo dài giữa các thành viên. Bạn đã góp phần giải quyết thế nào?\"",
    answer: "Thể hiện vai trò cầu nối: lắng nghe riêng từng bên để hiểu nguyên nhân gốc (thường là vai trò không rõ, áp lực công việc, khác biệt cách làm), đưa cuộc thảo luận về mục tiêu chung, đề xuất thỏa thuận làm việc cụ thể, và biết khi nào cần báo cho manager.",
    explanation: [
      "Senior không có quyền quản lý con người vẫn ảnh hưởng lớn tới sức khỏe của team. Người phỏng vấn tìm khả năng xử lý tình huống nhạy cảm một cách công bằng, không đứng về phe nào một cách cảm tính, và không né tránh.",
      "Ví dụ: hai kỹ sư liên tục tranh cãi trong code review. Nguyên nhân là không có chuẩn chung về style và kiến trúc. Bạn đề xuất cùng viết tài liệu chuẩn, đưa phần style vào linter tự động, và tách thảo luận thiết kế ra khỏi review. Căng thẳng giảm vì tranh cãi giờ dựa trên chuẩn đã thống nhất.",
      "Tránh kể chuyện mà bạn phán xét ai đúng ai sai, hoặc nói xấu đồng nghiệp. Nhấn vào giải pháp mang tính hệ thống và kết quả cho team.",
    ],
    followUps: [
      {
        question: "Khi nào nên đưa xung đột lên người quản lý?",
        answer: "Khi xung đột ảnh hưởng tới kết quả công việc hay sức khỏe của team, khi các bên không tự giải quyết được sau khi đã trao đổi trực tiếp, hay khi có hành vi không phù hợp (thiếu tôn trọng, quấy rối) thì báo ngay.",
      },
      {
        question: "Bạn giữ trung lập thế nào khi một bên là bạn thân của bạn?",
        answer: "Thừa nhận mối quan hệ, tập trung vào hành vi và tác động cụ thể thay vì con người, lắng nghe cả hai bên như nhau, và nếu cảm thấy không thể khách quan thì nhờ người khác hỗ trợ.",
      },
      {
        question: "Xung đột về cách làm khác xung đột cá nhân thế nào trong cách xử lý?",
        answer: "Xung đột về cách làm giải quyết được bằng tiêu chí chung, dữ liệu, và quy ước team. Xung đột cá nhân cần trao đổi riêng về hành vi và cảm nhận, đôi khi cần người quản lý hỗ trợ. Nhầm lẫn hai loại khiến cách xử lý không hiệu quả.",
      },
    ],
  },
  {
    id: "behavioral-senior-15",
    level: "senior",
    section: "Lãnh đạo & mentoring",
    topics: ["difficult-feedback", "communication", "leadership"],
    question: "\"Kể về một lần bạn phải đưa ra feedback khó cho đồng nghiệp hay người bạn mentoring.\" Làm sao để feedback thẳng thắn mà vẫn mang tính xây dựng?",
    answer: "Chọn tình huống có vấn đề thật ảnh hưởng tới công việc (chất lượng code liên tục kém, giao tiếp gây căng thẳng, không giữ cam kết). Kể cách bạn chuẩn bị (ví dụ cụ thể, tác động, điều mong muốn), cách nói (riêng tư, kịp thời, tập trung vào hành vi chứ không phải con người), cách lắng nghe phản hồi của họ, thỏa thuận về bước tiếp theo, và kết quả sau đó.",
    explanation: [
      "Mô hình SBI (Situation, Behavior, Impact) giúp feedback cụ thể và khách quan: 'Trong buổi review thiết kế hôm thứ Ba (tình huống), anh đã ngắt lời bạn B ba lần (hành vi), và sau đó bạn ấy không đóng góp ý kiến nữa (tác động).' Rồi hỏi góc nhìn của họ và cùng thống nhất hướng thay đổi.",
      "Né tránh feedback khó là lỗi phổ biến hơn feedback quá gay gắt: vấn đề kéo dài, tích tụ, và người kia không có cơ hội sửa cho tới khi bị đánh giá tiêu cực một cách bất ngờ. Ở cấp senior, đưa feedback kịp thời là một phần trách nhiệm.",
      "Kết quả tốt không phải lúc nào cũng là người kia thay đổi ngay. Câu chuyện có thể kết thúc bằng việc cần nhiều lần trao đổi, hay cần người quản lý tham gia. Điều quan trọng là bạn xử lý một cách tôn trọng, rõ ràng và có theo dõi.",
    ],
    followUps: [
      {
        question: "Người nhận feedback phản ứng tiêu cực hay phòng thủ thì sao?",
        answer: "Giữ bình tĩnh, lắng nghe để hiểu góc nhìn của họ (có thể có bối cảnh bạn không biết), nhắc lại mục tiêu chung, và có thể tạm dừng để họ suy nghĩ rồi trao đổi tiếp. Không biến cuộc nói chuyện thành tranh luận ai đúng ai sai.",
      },
      {
        question: "Có nên đưa feedback tích cực kèm feedback tiêu cực (kiểu sandwich) không?",
        answer: "Mô hình sandwich thường làm loãng thông điệp chính và khiến lời khen trở nên thiếu chân thành. Tốt hơn là đưa feedback tích cực thường xuyên và riêng biệt, còn feedback cần cải thiện thì nói thẳng, cụ thể, kèm sự tôn trọng.",
      },
      {
        question: "Đưa feedback cho người có cấp bậc cao hơn mình thế nào?",
        answer: "Hỏi xem họ có muốn nghe góc nhìn của bạn không, tập trung vào tác động lên công việc hay team, đưa ví dụ cụ thể, và đề xuất thay vì phán xét. Nhiều người ở vị trí cao hiếm khi nhận được feedback thẳng thắn và trân trọng nó.",
      },
    ],
  },

  // ---------- 6. Lương, kết thúc & hỏi ngược ----------
  {
    id: "behavioral-middle-23",
    level: "middle",
    section: "Lương, kết thúc & hỏi ngược",
    topics: ["salary", "negotiation"],
    question: "\"Mức lương mong muốn của bạn là bao nhiêu?\" Đàm phán đãi ngộ thế nào, và khi có nhiều offer cùng lúc thì so sánh và quyết định ra sao?",
    answer: "Tìm hiểu trước mức lương thị trường cho vị trí, cấp độ và thành phố (khảo sát lương, người quen, tin tuyển dụng có công khai lương). Đưa ra một khoảng có cơ sở với mức dưới là con số bạn hài lòng, nói rõ là tổng thu nhập hay lương cứng (gross hay net), và để ngỏ thương lượng theo toàn bộ gói đãi ngộ.",
    explanation: [
      "Nếu được hỏi quá sớm, có thể hỏi lại khoảng ngân sách của vị trí hoặc nói rằng bạn muốn hiểu rõ hơn về vai trò trước. Nhưng đừng né tránh mãi, vì nhiều nhà tuyển dụng cần con số để tiếp tục quy trình.",
      "Toàn bộ gói đãi ngộ gồm: lương cứng, thưởng (cố định hay theo hiệu suất), cổ phần, bảo hiểm, ngày nghỉ, làm việc từ xa, ngân sách học tập, chu kỳ xét tăng lương. Một offer lương thấp hơn có thể tốt hơn nhìn tổng thể.",
      "Khi đàm phán: lịch sự, dựa trên dữ liệu (mức thị trường, offer khác nếu có thật), thể hiện sự quan tâm tới công việc. Không nói dối về mức lương hiện tại hay về offer khác. Ở Việt Nam, nhớ làm rõ gross hay net và cách tính thưởng tháng 13.",
      "Khi có nhiều offer, xác định trước điều quan trọng nhất ở giai đoạn này (học hỏi, thu nhập, ổn định, cân bằng cuộc sống), rồi so sánh theo các tiêu chí đó, gồm tổng đãi ngộ quy đổi theo năm, người quản lý trực tiếp, thách thức kỹ thuật, và sức khỏe tài chính của công ty. Có thể chia sẻ với nhà tuyển dụng rằng bạn đang có offer khác để xin thêm thời gian hay thương lượng, nhưng phải trung thực. Từ chối thì lịch sự và sớm.",
    ],
    followUps: [
      {
        question: "Nhà tuyển dụng hỏi lương hiện tại thì có nên nói không?",
        answer: "Ở nhiều nơi bạn có quyền không tiết lộ. Có thể chuyển hướng sang mức mong muốn dựa trên thị trường và phạm vi công việc. Nếu quyết định nói, nói đúng sự thật vì có thể bị kiểm tra, và nêu rõ tổng đãi ngộ chứ không chỉ lương cứng.",
      },
      {
        question: "Offer thấp hơn kỳ vọng thì thương lượng thế nào?",
        answer: "Cảm ơn và thể hiện sự quan tâm tới vị trí, nêu con số mong muốn kèm cơ sở (mức thị trường, phạm vi trách nhiệm, offer khác nếu có thật), và hỏi họ có linh hoạt ở phần nào (lương, thưởng ký kết, cổ phần, ngày bắt đầu, cấp bậc).",
      },
      {
        question: "Nên hỏi gì trước khi nhận offer từ startup?",
        answer: "Đã gọi vốn tới vòng nào và còn đủ hoạt động bao lâu, cổ phần là bao nhiêu phần trăm và điều khoản vesting, kế hoạch sản phẩm và doanh thu, và tỉ lệ nghỉ việc của team. Coi cổ phần startup là giá trị không chắc chắn khi so sánh.",
      },
    ],
  },
  {
    id: "behavioral-middle-24",
    level: "middle",
    section: "Lương, kết thúc & hỏi ngược",
    topics: ["questions-to-ask", "reverse-interview"],
    question: "\"Bạn có câu hỏi nào cho chúng tôi không?\" Nên hỏi gì?",
    answer: "Luôn chuẩn bị 3–5 câu hỏi thật, phù hợp với người phỏng vấn: về công việc cụ thể (90 ngày đầu cần đạt gì, thách thức kỹ thuật lớn nhất hiện nay), về cách team làm việc (quy trình deploy, on-call, cách ra quyết định kỹ thuật), về phát triển (career ladder, mentoring), và về văn hóa (sự cố gần nhất được xử lý thế nào).",
    explanation: [
      "Trả lời 'không có câu hỏi' bị hiểu là thiếu quan tâm. Câu hỏi tốt cho thấy bạn đã suy nghĩ nghiêm túc, và quan trọng hơn là giúp bạn đánh giá xem có muốn làm ở đó không. Phỏng vấn là quá trình hai chiều.",
      "Câu hỏi cho thấy nhiều về môi trường thật: 'Lần gần nhất có sự cố lớn, team xử lý và rút kinh nghiệm thế nào?', 'Một thay đổi code đi từ lúc merge tới production mất bao lâu?', 'Tỉ lệ thời gian dành cho tính năng mới so với nợ kỹ thuật?', 'Điều gì anh chị muốn thay đổi ở team nếu có thể?'.",
      "Tránh hỏi những điều tìm được trên website, hỏi về lương hay ngày nghỉ ở vòng kỹ thuật (để dành cho HR), hoặc hỏi câu khiến người phỏng vấn khó xử. Điều chỉnh theo người: hỏi engineer về kỹ thuật và hằng ngày, hỏi manager về kỳ vọng và phát triển.",
    ],
    followUps: [
      {
        question: "Câu hỏi nào giúp đánh giá văn hóa kỹ thuật thật sự của team?",
        answer: "'Lần gần nhất có sự cố lớn, team đã xử lý và rút kinh nghiệm thế nào?', 'Một thay đổi code mất bao lâu từ khi merge tới production?', 'Quyết định kỹ thuật lớn được đưa ra thế nào?', 'Điều gì anh chị muốn thay đổi ở team nếu có thể?'.",
      },
      {
        question: "Có nên hỏi người phỏng vấn về đánh giá của họ với bạn không?",
        answer: "Có thể hỏi 'Anh chị có băn khoăn nào về kinh nghiệm của em cho vị trí này không?' để có cơ hội giải thích thêm. Hỏi một cách bình tĩnh, không gây áp lực, và lắng nghe để bổ sung thông tin.",
      },
      {
        question: "Hỏi về on-call và cân bằng công việc thế nào cho khéo?",
        answer: "Hỏi cụ thể về vận hành: 'Lịch on-call được tổ chức thế nào, một tuần on-call trung bình có bao nhiêu sự cố ngoài giờ?' Câu hỏi về quy trình được tiếp nhận tốt hơn câu hỏi chung chung về việc có phải làm thêm giờ không.",
      },
    ],
  },
  {
    id: "behavioral-middle-26",
    level: "middle",
    section: "Lương, kết thúc & hỏi ngược",
    topics: ["dont-know", "honesty", "problem-solving"],
    question: "Khi gặp một câu hỏi kỹ thuật mà bạn không biết câu trả lời, nên xử lý thế nào?",
    answer: "Nói thật là bạn không chắc hoặc chưa từng làm, rồi suy luận thành tiếng từ những gì bạn biết: các nguyên lý liên quan, cách bạn sẽ tìm hiểu hoặc thử nghiệm, và giả thuyết hợp lý nhất. Không đoán bừa một cách chắc chắn hay bịa ra kinh nghiệm.",
    explanation: [
      "Người phỏng vấn thường chủ ý hỏi tới giới hạn hiểu biết của bạn để xem cách bạn tư duy khi gặp điều chưa biết, vì đó là tình huống hằng ngày trong công việc. Một quá trình suy luận tốt thường được đánh giá cao hơn một câu trả lời học thuộc.",
      "Ví dụ: 'Em chưa từng vận hành Cassandra, nhưng nếu nó dùng replication theo quorum thì em đoán việc chọn mức nhất quán sẽ ảnh hưởng tới latency và khả năng đọc dữ liệu cũ. Em sẽ kiểm tra tài liệu về...' Cách trả lời này thể hiện kiến thức nền và tư duy.",
      "Bịa ra câu trả lời rất rủi ro: người phỏng vấn thường biết rõ chủ đề và sẽ hỏi tiếp, và việc bị phát hiện thiếu trung thực gần như chắc chắn khiến bạn bị loại, dù các phần khác tốt.",
    ],
    followUps: [
      {
        question: "Nếu bạn trả lời sai một câu kỹ thuật và nhận ra giữa chừng thì sao?",
        answer: "Chủ động sửa ngay: 'Em xin điều chỉnh lại, điều em vừa nói chưa đúng vì...' Việc tự phát hiện và sửa lỗi cho thấy tư duy phản biện và trung thực, thường được đánh giá tích cực.",
      },
      {
        question: "Có nên hỏi lại khi không hiểu rõ câu hỏi không?",
        answer: "Nên. Làm rõ yêu cầu, phạm vi, ràng buộc trước khi trả lời là kỹ năng được đánh giá cao, nhất là ở câu hỏi thiết kế và câu hỏi mơ hồ có chủ đích. Trả lời sai câu hỏi vì không hỏi lại là lỗi phổ biến.",
      },
      {
        question: "Bị hỏi về công nghệ ghi trong CV nhưng đã lâu không dùng thì sao?",
        answer: "Nói thật về mức độ và thời điểm sử dụng ('em dùng Kafka 2 năm trước trong một dự án, chủ yếu ở phía consumer'), rồi trả lời những gì bạn nhớ chắc. Chỉ ghi vào CV những gì bạn sẵn sàng được hỏi sâu.",
      },
    ],
  },
]);
