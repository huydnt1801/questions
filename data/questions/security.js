// Security backend — thứ tự học: xác thực → phân quyền → injection & input → API & lạm dụng → dữ liệu & secrets → supply chain & ứng phó sự cố.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Xác thực ----------
  {
    id: "security-middle-01",
    level: "middle",
    section: "Xác thực",
    topics: ["authentication", "login", "session", "password"],
    question: "Thiết kế luồng đăng nhập bằng mật khẩu cho một web app từ đầu tới cuối sao cho an toàn: lưu mật khẩu, chống dò mật khẩu, quản lý phiên và đăng xuất.",
    answer: "Lưu mật khẩu bằng Argon2id hoặc bcrypt (có salt, tham số đủ chậm). Chống dò bằng rate limit theo tài khoản và theo IP, thông báo lỗi chung chung, hỗ trợ MFA. Sau khi đăng nhập, tạo session id ngẫu nhiên mới, lưu ở server, gửi qua cookie HttpOnly, Secure, SameSite. Đăng xuất thì xóa phiên ở server, đổi mật khẩu thì thu hồi mọi phiên.",
    explanation: [
      "Lưu mật khẩu: hàm băm nhanh như SHA-256 cho phép GPU thử hàng tỉ mật khẩu mỗi giây nếu DB bị lộ. Argon2id (tốn bộ nhớ) hay bcrypt (cost 12 trở lên) làm mỗi lần thử tốn hàng chục tới hàng trăm mili giây. Salt riêng cho từng người dùng có sẵn trong định dạng hash. Có thể thêm pepper (một bí mật nằm ngoài DB, trong KMS) để DB lộ một mình chưa đủ để dò. Khi tăng tham số, băm lại lúc người dùng đăng nhập thành công.",
      "Chống dò mật khẩu: credential stuffing dùng danh sách mật khẩu bị lộ ở site khác, phân tán qua hàng nghìn IP. Vì vậy cần giới hạn theo tài khoản đích (ví dụ 5 lần sai mỗi 15 phút rồi tăng dần thời gian chờ) cộng giới hạn theo IP, kiểm tra mật khẩu trong danh sách bị lộ khi đăng ký (Have I Been Pwned theo k-anonymity), và bật MFA. Khóa cứng tài khoản sau N lần sai lại tạo ra lỗ hổng DoS, nên ưu tiên tăng độ trễ hoặc thêm thử thách (CAPTCHA).",
      "Phiên: tạo session id mới sau khi đăng nhập để chống session fixation. Session id có ít nhất 128 bit ngẫu nhiên từ CSPRNG. Lưu phiên ở server (Redis hay DB) kèm thời hạn tuyệt đối và thời hạn không hoạt động. Cookie dùng tiền tố __Host-, HttpOnly, Secure, SameSite=Lax. Duy trì danh sách phiên theo user để thu hồi tất cả khi đổi mật khẩu, khi phát hiện bất thường, hay khi người dùng bấm 'đăng xuất mọi thiết bị'.",
      "Thông báo lỗi giống nhau cho 'sai email' và 'sai mật khẩu', và thời gian phản hồi tương đương (vẫn chạy hàm băm khi email không tồn tại), để kẻ tấn công không dò được email nào đã đăng ký. Ghi audit log cho đăng nhập thành công và thất bại, và cảnh báo người dùng khi có đăng nhập từ thiết bị mới.",
    ],
    example: String.raw`// Go: github.com/alexedwards/argon2id (bọc golang.org/x/crypto/argon2)
hash, _ := argon2id.CreateHash(password, &argon2id.Params{
    Memory: 64 * 1024, Iterations: 3, Parallelism: 2, SaltLength: 16, KeyLength: 32,
})
// Lưu chuỗi hash (đã chứa tham số + salt); khi đăng nhập:
ok, _ := argon2id.ComparePasswordAndHash(input, storedHash)`,
    followUps: [
      {
        question: "Vì sao không khóa tài khoản vĩnh viễn sau 5 lần nhập sai?",
        answer: "Kẻ tấn công có thể cố tình nhập sai để khóa tài khoản của người khác hàng loạt (DoS). Nên dùng độ trễ tăng dần, khóa tạm thời có thời hạn, CAPTCHA, hoặc yêu cầu xác minh thêm, kết hợp phát hiện bất thường theo IP và thiết bị.",
      },
      {
        question: "Khi tăng cost của bcrypt, làm sao cập nhật hash cũ của hàng triệu người dùng?",
        answer: "Không thể tính lại vì không có mật khẩu gốc. Khi người dùng đăng nhập thành công (lúc đó có mật khẩu rõ), kiểm tra tham số của hash cũ, nếu thấp hơn chuẩn mới thì băm lại và lưu. Với hash cũ rất yếu như MD5, có thể bọc ngay: lưu bcrypt(md5(password)) rồi chuyển dần.",
      },
      {
        question: "Pepper khác salt thế nào và lưu ở đâu?",
        answer: "Salt là ngẫu nhiên theo từng người dùng, công khai, nằm cùng hash, chống rainbow table. Pepper là một bí mật dùng chung, không nằm trong DB (để ở KMS hoặc secret manager), nên chỉ lộ DB thì chưa dò được mật khẩu. Cần kế hoạch xoay vòng pepper (ghi phiên bản pepper vào hash).",
      },
      {
        question: "Làm sao thông báo lỗi đăng nhập không làm lộ email đã đăng ký, trong khi trang đăng ký vẫn phải báo 'email đã tồn tại'?",
        answer: "Ở đăng ký, trả lời chung kiểu 'đã gửi email xác nhận' rồi gửi email báo cho chủ tài khoản hiện có, thay vì báo lỗi trên màn hình. Kèm rate limit cho các endpoint đăng ký, quên mật khẩu, kiểm tra email để chống dò hàng loạt.",
      },
    ],
  },
  {
    id: "security-middle-02",
    level: "middle",
    section: "Xác thực",
    topics: ["jwt", "token", "signature", "revocation"],
    question: "JWT được cấu tạo và xác minh thế nào? Những lỗ hổng phổ biến khi dùng JWT là gì, và làm sao thu hồi được một JWT?",
    answer: "JWT gồm header, payload (claims) và chữ ký, mã hóa base64url, chỉ được ký chứ không mã hóa. Server phải xác minh chữ ký với thuật toán cố định, cùng exp, iss, aud. Lỗ hổng hay gặp: chấp nhận alg từ token (alg=none, nhầm RS256 thành HS256), không kiểm tra aud, thời hạn quá dài, lưu ở localStorage. Thu hồi bằng access token ngắn hạn kết hợp refresh token lưu ở server có thể thu hồi, hoặc danh sách chặn theo jti.",
    explanation: [
      "Ưu điểm của JWT là tự chứa thông tin: service xác minh bằng khóa công khai mà không cần gọi DB hay auth server, rất hợp với hệ thống nhiều service. Cái giá là không thể 'xóa' token đã phát hành: token còn hạn thì còn dùng được, kể cả khi người dùng đã bị khóa hay đổi mật khẩu.",
      "Thuật toán phải do server cố định, không đọc từ header của token. Tấn công kinh điển: server dùng RS256 nhưng thư viện chấp nhận cả HS256, kẻ tấn công ký token bằng HMAC với khóa bí mật chính là public key (vốn công khai). Hay alg=none với thư viện cũ. Trường kid cũng phải được kiểm tra theo whitelist, vì nhiều triển khai dùng nó để tra file hay query DB, gây path traversal hay SQL injection.",
      "Kiểm tra aud (token này có dành cho service của tôi không) là bắt buộc trong hệ nhiều service. Nếu không, token phát cho một service ít quan trọng có thể dùng để gọi service thanh toán. Kiểm tra exp và nbf có dung sai nhỏ cho lệch đồng hồ, và iss đúng nhà phát hành.",
      "Mô hình phổ biến: access token 5–15 phút, refresh token dài hạn lưu ở server (hoặc ít nhất có định danh để thu hồi) và xoay vòng mỗi lần dùng. Khi cần thu hồi tức thì một access token (tài khoản bị chiếm), dùng danh sách chặn theo jti hoặc theo user kèm mốc thời gian, lưu trong Redis với TTL bằng thời hạn token.",
    ],
    example: String.raw`// Node (jose): cố định thuật toán, issuer, audience
const { payload } = await jwtVerify(token, publicKey, {
  algorithms: ["ES256"],
  issuer: "https://auth.example.com",
  audience: "payments-api",
  clockTolerance: 30,
});`,
    followUps: [
      {
        question: "Refresh token rotation và reuse detection hoạt động thế nào?",
        answer: "Mỗi lần dùng refresh token, server cấp refresh token mới và vô hiệu hóa cái cũ, các token cùng một 'họ'. Nếu một refresh token đã dùng rồi lại được gửi tới lần nữa, nghĩa là có thể đã bị đánh cắp, server thu hồi cả họ token và buộc đăng nhập lại.",
      },
      {
        question: "Nên đặt JWT ở localStorage hay cookie?",
        answer: "localStorage bị JavaScript đọc được nên lộ ngay khi có XSS. Cookie HttpOnly không đọc được bằng JS, nhưng tự gửi kèm request nên cần chống CSRF (SameSite, CSRF token). Với SPA cùng domain, cookie HttpOnly kèm SameSite thường an toàn hơn. Mô hình BFF giữ token ở server và chỉ đưa cookie phiên cho trình duyệt.",
      },
      {
        question: "Có nên đưa quyền hạn (roles, permissions) vào JWT không?",
        answer: "Đưa vài vai trò thô thì tiện, nhưng quyền thay đổi sẽ không có hiệu lực cho tới khi token hết hạn, và token phình to nếu nhiều quyền. Quyền chi tiết hay quyền trên từng tài nguyên nên kiểm tra tại service lúc xử lý request, dựa trên dữ liệu hiện tại.",
      },
      {
        question: "HS256 và RS256 hoặc ES256 khác nhau ở điểm nào quan trọng trong hệ nhiều service?",
        answer: "HS256 dùng một bí mật chung để vừa ký vừa xác minh, nên mọi service xác minh đều có thể tạo token giả. RS256 hay ES256 dùng khóa riêng để ký (chỉ auth server giữ) và khóa công khai để xác minh, phân phối qua JWKS và xoay vòng được theo kid.",
      },
    ],
  },
  {
    id: "security-middle-03",
    level: "middle",
    section: "Xác thực",
    topics: ["password-reset", "account-recovery", "enumeration"],
    question: "Thiết kế chức năng quên mật khẩu (password reset) an toàn như thế nào?",
    answer: "Sinh token ngẫu nhiên đủ dài từ CSPRNG, chỉ lưu hash của token, dùng một lần, hết hạn nhanh (15–60 phút), gắn với đúng tài khoản. Phản hồi giống nhau dù email có tồn tại hay không. Sau khi đặt lại mật khẩu thì thu hồi mọi phiên và token khác, và thông báo cho người dùng qua email.",
    explanation: [
      "Token lưu dạng hash (SHA-256 là đủ vì token có entropy cao) để kẻ đọc được DB không dùng được token đang chờ. So sánh bằng hàm thời gian hằng. Không dùng giá trị đoán được như timestamp, id người dùng, hay hàm random thông thường không dành cho mật mã.",
      "Link reset không được lộ qua header Referer khi trang reset tải tài nguyên bên thứ ba: đặt Referrer-Policy: no-referrer, hoặc đổi token sang phiên ngắn ngay khi mở link rồi chuyển hướng tới URL không có token. URL trong email cũng có thể bị các công cụ quét link tự động mở, nên đừng đặt lại mật khẩu chỉ vì GET tới link, mà phải có form xác nhận.",
      "Host header injection: nếu link reset được tạo từ header Host của request, kẻ tấn công gửi yêu cầu reset cho nạn nhân với Host trỏ về domain của họ, nạn nhân bấm link và token bị gửi tới kẻ tấn công. Domain trong link phải lấy từ cấu hình cố định.",
      "Kèm theo: rate limit theo email và theo IP để tránh spam hộp thư và dò email, vô hiệu hóa token cũ khi tạo token mới, và nếu tài khoản có MFA thì quy trình khôi phục cũng phải xác minh yếu tố thứ hai, nếu không MFA bị vượt qua bằng chức năng quên mật khẩu.",
    ],
    followUps: [
      {
        question: "Vì sao không gửi mật khẩu mới qua email thay vì link reset?",
        answer: "Mật khẩu nằm trong hộp thư lâu dài dưới dạng văn bản rõ, và ai đọc được email (hoặc bản sao lưu email) đều đăng nhập được. Link reset ngắn hạn, dùng một lần, và người dùng tự đặt mật khẩu mới.",
      },
      {
        question: "Kẻ tấn công chiếm được email của nạn nhân thì hệ thống còn bảo vệ được gì?",
        answer: "Không nhiều, vì email là kênh khôi phục. Có thể giảm thiệt hại: yêu cầu MFA khi reset, thời gian chờ và thông báo qua kênh khác (SMS, ứng dụng) với thao tác nhạy cảm như đổi email hay rút tiền, và giới hạn thao tác giá trị cao một thời gian sau khi reset.",
      },
      {
        question: "Token reset có nên gắn với phiên trình duyệt đã yêu cầu reset không?",
        answer: "Thường là không, vì người dùng hay yêu cầu trên máy tính rồi mở email trên điện thoại. An toàn hơn là giữ token ngắn hạn, dùng một lần, và gửi thông báo khi mật khẩu đã đổi để người dùng phát hiện nếu không phải họ làm.",
      },
    ],
  },
  {
    id: "security-senior-01",
    level: "senior",
    section: "Xác thực",
    topics: ["oauth2", "oidc", "pkce", "sso"],
    question: "OAuth 2.0 và OpenID Connect giải quyết bài toán gì? Luồng Authorization Code kèm PKCE diễn ra thế nào, và những lỗi triển khai nào hay gây lỗ hổng?",
    answer: "OAuth 2.0 là giao thức ủy quyền: cho một ứng dụng truy cập tài nguyên thay mặt người dùng mà không cần mật khẩu của họ (access token). OIDC là lớp xác thực xây trên OAuth: thêm id_token cho biết người dùng là ai. Authorization Code kèm PKCE là luồng khuyến nghị cho mọi loại client. Lỗi hay gặp: không kiểm tra state, redirect_uri lỏng lẻo, dùng id_token để gọi API, và không xác minh đầy đủ token.",
    explanation: [
      "Luồng: client sinh code_verifier ngẫu nhiên, gửi code_challenge = SHA256(verifier) cùng state ngẫu nhiên khi chuyển người dùng sang authorization server. Người dùng đăng nhập và đồng ý, server chuyển về redirect_uri kèm code. Client kiểm tra state khớp (chống CSRF), rồi gửi code cùng code_verifier tới token endpoint để đổi lấy access token (và id_token, refresh token). Kẻ chặn được code cũng không đổi được token vì không có verifier.",
      "Implicit flow (token trả thẳng trên URL) đã bị loại khỏi khuyến nghị vì token lộ qua lịch sử trình duyệt, Referer và log. SPA và mobile dùng Authorization Code kèm PKCE. Giao tiếp giữa các máy không có người dùng thì dùng Client Credentials.",
      "redirect_uri phải khớp chính xác với danh sách đã đăng ký. So khớp theo tiền tố hay cho phép subdomain tùy ý dẫn tới việc code bị chuyển tới trang của kẻ tấn công (kết hợp với open redirect là kịch bản kinh điển).",
      "Phân biệt token: id_token dành cho client để biết ai đã đăng nhập (aud là client_id), không dùng để gọi API. Access token dành cho resource server (aud là API). API chỉ chấp nhận access token có aud và scope phù hợp. Đăng nhập bằng 'Login with X' phải dựa trên sub kèm iss làm định danh, không dựa vào email chưa được xác minh, nếu không sẽ bị chiếm tài khoản.",
    ],
    example: String.raw`GET /authorize?response_type=code&client_id=web&redirect_uri=https://app.example.com/cb
    &scope=openid%20profile%20orders.read&state=Z3kq...&code_challenge=E9Mel...&code_challenge_method=S256

POST /token
grant_type=authorization_code&code=SplxlO...&redirect_uri=https://app.example.com/cb
&client_id=web&code_verifier=dBjftJeZ4CVP...`,
    followUps: [
      {
        question: "Vì sao không được liên kết tài khoản dựa trên email từ nhà cung cấp OAuth?",
        answer: "Một số nhà cung cấp cho đặt email chưa xác minh. Kẻ tấn công tạo tài khoản ở nhà cung cấp đó với email của nạn nhân và đăng nhập vào tài khoản của nạn nhân ở site bạn. Dùng cặp (iss, sub) làm định danh, chỉ tin email khi email_verified là true, và yêu cầu xác nhận khi liên kết với tài khoản đã có.",
      },
      {
        question: "Scope và quyền trong ứng dụng khác nhau thế nào?",
        answer: "Scope giới hạn những gì client được phép làm thay người dùng (ví dụ orders.read). Quyền thực sự vẫn là giao của scope với quyền của chính người dùng đó trên tài nguyên cụ thể. API phải kiểm tra cả hai, không coi scope là phân quyền đầy đủ.",
      },
      {
        question: "Đăng xuất trong hệ thống SSO phức tạp ở điểm nào?",
        answer: "Có nhiều phiên: phiên ở ứng dụng, phiên ở identity provider, và các token đã phát. Xóa phiên ứng dụng không đăng xuất khỏi IdP (người dùng bấm đăng nhập lại là vào ngay). Cần RP-initiated logout, back-channel logout để IdP báo cho các ứng dụng, và thu hồi refresh token.",
      },
      {
        question: "Khi nào nên tự xây authorization server và khi nào dùng dịch vụ có sẵn?",
        answer: "Gần như luôn nên dùng giải pháp có sẵn (Keycloak, Auth0, Cognito, Ory...), vì giao thức có rất nhiều trường hợp biên về bảo mật. Tự xây chỉ khi có yêu cầu đặc biệt và đội ngũ đủ năng lực, và khi đó dùng thư viện đã được kiểm chứng thay vì tự cài đặt đặc tả.",
      },
    ],
  },
  {
    id: "security-senior-02",
    level: "senior",
    section: "Xác thực",
    topics: ["service-to-service", "token-exchange", "identity-propagation"],
    question: "Trong hệ thống microservice, xác thực giữa các service và truyền danh tính người dùng qua nhiều tầng nên được thiết kế thế nào?",
    answer: "Hai câu hỏi riêng: service nào đang gọi (danh tính workload: mTLS với SPIFFE, hoặc token client credentials ngắn hạn) và người dùng nào đang được phục vụ (truyền token của người dùng hoặc token được trao đổi lại cho từng đích). Mỗi service xác minh cả hai, áp dụng quyền theo tổ hợp, và không bao giờ tin header danh tính chỉ vì request 'đến từ mạng nội bộ'.",
    explanation: [
      "Anti-pattern phổ biến: API gateway xác thực người dùng rồi đặt header X-User-Id, các service phía sau tin header đó. Bất kỳ ai gọi thẳng được vào service (một service bị chiếm, một pod gỡ lỗi, SSRF) đều giả mạo được mọi người dùng.",
      "Cách tốt hơn: gateway chuyển tiếp hoặc đổi token của người dùng thành một token nội bộ được ký, có aud là service đích và thời hạn rất ngắn. Service đích xác minh chữ ký. OAuth Token Exchange (RFC 8693) chuẩn hóa việc 'đổi token này lấy token dành cho service khác', có thể ghi lại cả chuỗi bên gọi (act claim).",
      "Danh tính workload: mTLS qua service mesh cho biết chính xác service nào đang gọi. Từ đó áp dụng chính sách 'chỉ order-service được gọi POST /payments'. Kết hợp với danh tính người dùng để chặn trường hợp một service hợp lệ bị lạm dụng để truy cập dữ liệu của người dùng khác (confused deputy).",
      "Tác vụ nền (job, consumer) không có người dùng trực tiếp: ghi rõ người dùng khởi tạo vào message, và service xử lý message vẫn kiểm tra quyền với danh tính đó thay vì chạy với quyền tối cao.",
    ],
    followUps: [
      {
        question: "Confused deputy là gì trong bối cảnh này?",
        answer: "Một service có quyền rộng bị lừa dùng quyền đó thay cho bên không có quyền. Ví dụ service xuất báo cáo được phép đọc mọi đơn hàng, nhận yêu cầu 'xuất đơn 123' từ người dùng không sở hữu đơn đó và cứ thế làm. Phòng tránh bằng cách luôn kiểm tra quyền theo danh tính của người dùng gốc, không theo quyền của service.",
      },
      {
        question: "Vì sao token nội bộ nên có thời hạn rất ngắn và aud cụ thể?",
        answer: "Token nội bộ bị lộ (qua log, qua service bị chiếm) chỉ dùng được với đúng một service và trong vài phút. Nếu dùng một token toàn năng, dài hạn, lộ một lần là truy cập được toàn hệ thống.",
      },
      {
        question: "mTLS đã xác thực service rồi thì có cần token nữa không?",
        answer: "mTLS chỉ cho biết service nào đang gọi, không cho biết người dùng nào và với quyền gì. Vẫn cần ngữ cảnh người dùng để phân quyền theo từng tài nguyên. mTLS và token bổ sung cho nhau.",
      },
    ],
  },
  {
    id: "security-senior-03",
    level: "senior",
    section: "Xác thực",
    topics: ["mfa", "webauthn", "passkeys", "phishing"],
    question: "So sánh các phương thức MFA (SMS OTP, TOTP, push, WebAuthn/passkeys) về khả năng chống tấn công. Vì sao passkeys được gọi là phishing-resistant?",
    answer: "SMS OTP yếu nhất (SIM swap, chặn tin nhắn, bị lừa đọc mã). TOTP tốt hơn nhưng vẫn bị trang giả mạo lấy mã và dùng ngay (real-time phishing). Push dễ bị tấn công 'spam thông báo' (MFA fatigue). WebAuthn hay passkeys dùng cặp khóa gắn với đúng domain: trình duyệt chỉ ký challenge cho origin thật, nên trang giả mạo không nhận được gì dùng được.",
    explanation: [
      "Với OTP, người dùng là người kiểm tra domain bằng mắt, và con người thường không phát hiện được domain giả. Các bộ công cụ phishing hiện đại đứng giữa (reverse proxy) chuyển tiếp mật khẩu và OTP tới site thật trong vài giây và lấy cookie phiên.",
      "WebAuthn: khi đăng ký, thiết bị tạo cặp khóa cho đúng RP ID (domain), server lưu khóa công khai. Khi đăng nhập, server gửi challenge ngẫu nhiên, thiết bị ký challenge kèm origin. Server xác minh chữ ký và origin. Trang giả mạo có origin khác nên thiết bị không ký cho nó, và không có bí mật nào để người dùng 'đọc' cho kẻ tấn công.",
      "Passkeys là WebAuthn credential được đồng bộ qua tài khoản nền tảng (iCloud, Google), giải quyết vấn đề mất thiết bị, và có thể thay hẳn mật khẩu. Đánh đổi: phụ thuộc hệ sinh thái, và việc khôi phục tài khoản trở thành điểm yếu mới cần thiết kế cẩn thận.",
      "Triển khai thực tế: cho phép nhiều phương thức, ưu tiên passkey và TOTP, chỉ dùng SMS làm dự phòng. Có number matching cho push để chống MFA fatigue, mã khôi phục dùng một lần, và yêu cầu MFA lại (step-up) cho thao tác nhạy cảm như đổi email hay rút tiền.",
    ],
    followUps: [
      {
        question: "MFA fatigue attack là gì và chống thế nào?",
        answer: "Kẻ tấn công có mật khẩu liên tục gửi yêu cầu push cho tới khi nạn nhân bấm chấp nhận cho đỡ phiền. Chống bằng number matching (nhập số hiển thị trên màn hình đăng nhập), giới hạn số lần push, hiển thị vị trí và thiết bị, và cảnh báo khi có nhiều yêu cầu bị từ chối.",
      },
      {
        question: "Step-up authentication là gì?",
        answer: "Yêu cầu xác thực lại hoặc xác thực mạnh hơn khi người dùng chuẩn bị làm thao tác nhạy cảm, dù đã đăng nhập. Ví dụ phiên đăng nhập 7 ngày vẫn phải nhập lại passkey trước khi đổi email hay chuyển tiền. Thường ghi thời điểm xác thực gần nhất (auth_time) và kiểm tra nó.",
      },
      {
        question: "Mã khôi phục (recovery codes) nên lưu và dùng ra sao?",
        answer: "Sinh vài mã ngẫu nhiên, hiển thị một lần, server chỉ lưu hash, mỗi mã dùng một lần, và thông báo cho người dùng mỗi khi dùng. Khôi phục bằng hỗ trợ khách hàng phải có quy trình xác minh danh tính chặt, vì đó thường là điểm yếu nhất của hệ thống.",
      },
    ],
  },

  // ---------- 2. Phân quyền ----------
  {
    id: "security-middle-04",
    level: "middle",
    section: "Phân quyền",
    topics: ["idor", "bola", "authorization"],
    question: "IDOR (hay BOLA, lỗi phân quyền theo từng đối tượng) xảy ra như thế nào? Vì sao đây là lỗ hổng API phổ biến nhất và phòng chống một cách có hệ thống ra sao?",
    answer: "IDOR xảy ra khi API kiểm tra người dùng đã đăng nhập nhưng không kiểm tra họ có quyền với đúng đối tượng được yêu cầu, ví dụ GET /invoices/1043 trả hóa đơn của người khác chỉ vì đổi số. Nó phổ biến vì phải kiểm tra ở mọi endpoint và rất dễ quên một chỗ. Phòng chống bằng cách tập trung việc kiểm tra quyền vào truy vấn dữ liệu (luôn lọc theo chủ sở hữu hoặc tenant), có lớp policy chung, và test tự động cho truy cập chéo.",
    explanation: [
      "Id khó đoán (UUID) chỉ làm việc dò khó hơn, không phải là phân quyền. Id thường bị lộ qua URL chia sẻ, log, email, hay các API khác. Lỗ hổng vẫn còn nguyên, chỉ bị che đi.",
      "Cách hiệu quả là để chính truy vấn dữ liệu mang điều kiện quyền: repository nhận ngữ cảnh người dùng và luôn thêm WHERE owner_id = ? hay tenant_id = ?, thay vì lấy theo id rồi mới kiểm tra (dễ quên kiểm tra). Trả 404 thay vì 403 cho đối tượng không thuộc về người dùng để không xác nhận sự tồn tại của nó.",
      "Các dạng ít được chú ý: endpoint con (/orders/1/items/9 kiểm tra order nhưng item 9 thuộc order khác), thao tác hàng loạt (truyền danh sách id, chỉ id đầu được kiểm tra), id nằm trong body thay vì URL, GraphQL resolver lồng nhau, file export hay link tải tệp, và message hay job nền xử lý theo id do người dùng gửi lên.",
      "Kiểm thử: với mỗi endpoint, test tự động tạo dữ liệu cho người dùng A rồi gọi với danh tính B và kỳ vọng 404. Đưa vào CI như một bộ test bắt buộc khi thêm endpoint mới. Có thể sinh tự động từ OpenAPI spec.",
    ],
    example: String.raw`-- Sai: lấy theo id rồi quên kiểm tra quyền
SELECT * FROM invoices WHERE id = $1;
-- Đúng: điều kiện quyền nằm trong chính truy vấn
SELECT * FROM invoices WHERE id = $1 AND customer_id = $2;  -- 0 hàng => 404`,
    followUps: [
      {
        question: "Vì sao trả 404 thay vì 403 cho tài nguyên không thuộc về người dùng?",
        answer: "403 xác nhận rằng tài nguyên đó có tồn tại, giúp kẻ tấn công dò ra id hợp lệ và thông tin kinh doanh (số lượng khách hàng, đơn hàng). 404 không tiết lộ gì. Admin có quyền xem thì vẫn nhận 200 bình thường.",
      },
      {
        question: "Phát hiện IDOR trên một codebase lớn có sẵn bằng cách nào?",
        answer: "Liệt kê mọi endpoint nhận id từ người dùng (từ route và OpenAPI), tìm các truy vấn lấy theo id mà không có điều kiện chủ sở hữu hay tenant, và chạy test truy cập chéo tự động với hai tài khoản. Công cụ như Burp Autorize hỗ trợ lặp lại request với danh tính khác.",
      },
      {
        question: "Mass assignment liên quan gì tới phân quyền?",
        answer: "Nếu API bind thẳng JSON vào entity, người dùng có thể gửi thêm field như role: admin, owner_id, hay price và tự leo quyền. Phải dùng DTO chỉ chứa field được phép sửa, hoặc whitelist field, và kiểm tra quyền riêng cho những field nhạy cảm.",
      },
    ],
  },
  {
    id: "security-middle-15",
    level: "middle",
    section: "Phân quyền",
    topics: ["bfla", "admin-endpoints", "privilege-escalation"],
    question: "Lỗi phân quyền theo chức năng (BFLA) khác IDOR thế nào? Vì sao endpoint admin, endpoint nội bộ và API phiên bản cũ thường là nơi bị leo quyền?",
    answer: "IDOR là truy cập sai đối tượng (đơn của người khác). BFLA là gọi được chức năng không dành cho vai trò của mình: người dùng thường gọi được POST /admin/users/{id}/role, DELETE trên tài nguyên chỉ được đọc, hay endpoint 'nội bộ' không có xác thực. Chúng hay xảy ra vì kiểm tra quyền rải rác theo từng handler, endpoint admin được coi là 'không ai biết', và API cũ (/v1) không được bảo trì cùng chuẩn với API mới.",
    explanation: [
      "Kẻ tấn công đoán endpoint admin rất dễ: đọc mã JavaScript của frontend (thường chứa mọi route, kể cả của admin), đổi GET thành PUT hay DELETE trên cùng đường dẫn, đổi /api/v2 thành /api/v1, hay thử các đường dẫn phổ biến như /internal, /actuator, /debug.",
      "Phòng tránh có hệ thống: mặc định từ chối, mọi route phải khai báo quyền cần thiết (annotation, middleware theo nhóm route) và có test kiểm tra không route nào thiếu khai báo. Tách ứng dụng admin ra service hay host riêng, chỉ truy cập qua mạng nội bộ hay identity-aware proxy, kèm MFA.",
      "Endpoint vận hành như Spring Boot Actuator (/actuator/env, /heapdump), pprof của Go, trang debug của framework thường bị lộ ra internet và chứa bí mật hay cho phép thay đổi cấu hình. Chạy chúng trên cổng riêng không công khai.",
      "Leo quyền theo chiều dọc còn xảy ra qua chính chức năng quản lý người dùng: người quản lý của một nhóm tự gán vai trò cao hơn vai trò của mình, hay mời người khác với vai trò owner. Quy tắc: không ai cấp được quyền vượt quá quyền của chính họ.",
    ],
    followUps: [
      {
        question: "Làm sao bảo đảm không có endpoint nào bị quên kiểm tra quyền?",
        answer: "Đặt kiểm tra ở router hay middleware theo mặc định từ chối, bắt buộc mỗi route khai báo quyền, và viết test duyệt toàn bộ danh sách route để fail khi có route không khai báo. Kết hợp test gọi mọi endpoint với vai trò thấp nhất và kỳ vọng 403.",
      },
      {
        question: "API phiên bản cũ nên được xử lý thế nào về mặt bảo mật?",
        answer: "Duy trì danh mục các API đang chạy (kể cả bản cũ và endpoint ẩn), áp dụng cùng middleware xác thực và phân quyền cho mọi phiên bản, theo dõi lưu lượng để gỡ bỏ phiên bản không còn dùng, và đưa chúng vào phạm vi quét bảo mật.",
      },
      {
        question: "Vì sao không nên dựa vào việc ẩn đường dẫn admin (security through obscurity)?",
        answer: "Đường dẫn bị lộ qua mã frontend, log, tài liệu, lịch sử trình duyệt, hay chỉ cần dò bằng danh sách phổ biến. Ẩn có thể giảm nhiễu từ bot, nhưng xác thực và phân quyền thực sự mới là lớp bảo vệ.",
      },
    ],
  },
  {
    id: "security-senior-04",
    level: "senior",
    section: "Phân quyền",
    topics: ["rbac", "abac", "rebac", "policy-engine"],
    question: "So sánh các mô hình phân quyền RBAC, ABAC và ReBAC. Khi hệ thống lớn dần, nên đặt logic phân quyền ở đâu?",
    answer: "RBAC: quyền gắn với vai trò, đơn giản, hợp với quyền thô theo chức năng. ABAC: quyết định dựa trên thuộc tính của người dùng, tài nguyên và ngữ cảnh (phòng ban, trạng thái, thời gian), linh hoạt nhưng khó kiểm toán. ReBAC: quyền suy ra từ quan hệ (thành viên của thư mục chứa tài liệu), hợp với chia sẻ kiểu Google Drive. Khi lớn dần, tách logic thành policy tập trung (OPA, Cedar, SpiceDB) nhưng thực thi tại từng service.",
    explanation: [
      "RBAC thuần thường bùng nổ vai trò: 'manager-HN-chỉ-đọc-báo-cáo-tháng'. Đó là dấu hiệu cần thuộc tính hay quan hệ. Thực tế đa số hệ thống kết hợp: vai trò cho quyền chức năng, cộng điều kiện theo chủ sở hữu hay tenant, cộng quan hệ chia sẻ.",
      "ReBAC theo mô hình Zanzibar (Google): lưu các bộ ba quan hệ (tài liệu#viewer@user, thư mục#parent@tài liệu), và quyền được suy ra qua đồ thị. Trả lời tốt 'ai được xem tài liệu này' và 'người này được xem những gì'. SpiceDB, OpenFGA là các triển khai mã nguồn mở. Thách thức là tính nhất quán giữa dữ liệu quan hệ và dữ liệu nghiệp vụ.",
      "Policy as code (OPA với Rego, AWS Cedar) tách quyết định khỏi code nghiệp vụ: chính sách được review, test, version như code, và kiểm toán được. Service gọi engine (sidecar hay thư viện nhúng) với input là chủ thể, hành động, tài nguyên. Tuy vậy, lọc danh sách ('mọi đơn hàng tôi được xem') vẫn khó với policy engine thuần, thường cần chuyển chính sách thành điều kiện truy vấn.",
      "Nguyên tắc chung: mặc định từ chối, kiểm tra ở tầng service gần dữ liệu (không chỉ ở gateway hay UI), ghi audit log cho quyết định quan trọng, và có test chính sách cho cả trường hợp cho phép lẫn từ chối.",
    ],
    followUps: [
      {
        question: "Vì sao không được chỉ ẩn nút trên giao diện để phân quyền?",
        answer: "API vẫn gọi được trực tiếp bằng curl hay công cụ của trình duyệt. UI chỉ là trải nghiệm, phân quyền thật phải nằm ở server cho mọi endpoint.",
      },
      {
        question: "Làm sao thực hiện 'liệt kê các tài liệu tôi được xem' hiệu quả với ReBAC?",
        answer: "Hoặc dùng API lookup của hệ thống ReBAC để lấy danh sách id rồi truy vấn dữ liệu, hoặc vật chất hóa quyền (bảng quyền đã tính sẵn, cập nhật khi quan hệ đổi) để có thể JOIN và phân trang trong DB. Lọc sau khi truy vấn (lấy 100 rồi loại bớt) làm hỏng phân trang và chậm.",
      },
      {
        question: "Thay đổi quyền cần có hiệu lực ngay hay chấp nhận trễ?",
        answer: "Thu hồi quyền (nhân viên nghỉ việc, gỡ chia sẻ) thường cần hiệu lực gần như ngay lập tức, còn cấp thêm quyền có thể trễ vài giây. Nếu cache quyết định phân quyền hay đưa quyền vào token, phải tính tới độ trễ đó và có cách vô hiệu hóa cache khi thu hồi.",
      },
    ],
  },
  {
    id: "security-senior-05",
    level: "senior",
    section: "Phân quyền",
    topics: ["multi-tenancy", "tenant-isolation", "defense-in-depth"],
    question: "Trong SaaS multi-tenant dùng chung database, dữ liệu của tenant này có thể rò sang tenant khác qua những đường nào ngoài truy vấn quên điều kiện tenant_id? Phòng thủ nhiều lớp thế nào?",
    answer: "Ngoài truy vấn, rò rỉ thường xảy ra qua: cache key thiếu tenant, job nền và consumer không mang ngữ cảnh tenant, ThreadLocal chưa được dọn trong thread pool, search index và file storage dùng chung, export và báo cáo, log, và các công cụ admin hay hỗ trợ. Phòng thủ bằng ngữ cảnh tenant bắt buộc ở mọi đường vào, cơ chế tự động áp điều kiện tenant, row-level security trong DB, và test tự động cho truy cập chéo.",
    explanation: [
      "Cache: key product:{id} không có tenant, trong khi id chỉ duy nhất trong phạm vi tenant (hoặc dữ liệu được cá nhân hóa theo tenant), nên tenant B đọc được bản cache của tenant A. Mọi key cache phải chứa tenant, nên dùng hàm tạo key chung.",
      "Bất đồng bộ: message trên queue không mang tenant_id, consumer xử lý với ngữ cảnh 'mặc định' hay ngữ cảnh còn sót từ message trước (ThreadLocal không được clear). Hãy bắt buộc tenant trong envelope của message và đặt ngữ cảnh rõ ràng cho mỗi message, kể cả khi lỗi.",
      "Lớp phòng thủ: (1) tầng truy cập dữ liệu tự động thêm điều kiện tenant (Hibernate filter, global scope, repository bọc sẵn), (2) RLS trong PostgreSQL với biến phiên đặt theo transaction, nên kể cả truy vấn thô quên điều kiện cũng không thấy dữ liệu tenant khác, (3) index và bucket tách theo tenant hoặc luôn có prefix, (4) audit log và cảnh báo khi có truy cập xuyên tenant.",
      "Công cụ nội bộ cho nhân viên hỗ trợ thường bỏ qua mọi lớp này. Hãy cho chúng chế độ 'giả danh' có thời hạn, có lý do, có audit, thay vì quyền đọc toàn bộ DB.",
    ],
    followUps: [
      {
        question: "Dùng RLS thì còn cần lọc tenant trong code không?",
        answer: "Nên giữ cả hai. Lọc trong code giúp planner dùng index đúng và làm rõ ý định, còn RLS là lưới an toàn khi code sai. Lưu ý RLS bị owner của bảng và superuser bỏ qua, nên ứng dụng phải chạy với role riêng, và với connection pool phải đặt biến phiên bằng SET LOCAL trong từng transaction.",
      },
      {
        question: "Làm sao kiểm thử cách ly tenant một cách tự động?",
        answer: "Tạo hai tenant với dữ liệu giống hệt về cấu trúc, chạy mọi test API với danh tính tenant A nhưng truy cập id của tenant B và kỳ vọng 404. Thêm test cho cache, export, search. Có thể chạy fuzz bằng cách hoán đổi token giữa hai tenant trên toàn bộ bộ test hồi quy.",
      },
      {
        question: "Khi nào nên tách DB riêng cho từng tenant vì lý do bảo mật?",
        answer: "Khi khách hàng yêu cầu theo hợp đồng hay quy định (y tế, tài chính, chính phủ), khi cần khóa mã hóa riêng theo tenant, hoặc khi hậu quả rò rỉ quá lớn. Đánh đổi là chi phí vận hành và migration tăng theo số tenant. Mô hình lai (tenant lớn hay nhạy cảm dùng DB riêng) là phổ biến.",
      },
    ],
  },

  // ---------- 3. Injection & dữ liệu đầu vào ----------
  {
    id: "security-middle-05",
    level: "middle",
    section: "Injection & dữ liệu đầu vào",
    topics: ["sql-injection", "nosql-injection", "orm"],
    question: "Đã dùng ORM và prepared statement thì còn bị SQL injection ở đâu? Kể các dạng injection vượt qua được 'tham số hóa', kể cả với NoSQL.",
    answer: "Ở những chỗ không tham số hóa được hoặc lập trình viên ghép chuỗi: tên cột và hướng ORDER BY động, tên bảng, mệnh đề IN tự ghép, LIKE với ký tự đại diện, API raw hay native query của ORM, câu lệnh tạo trong stored procedure, và second-order injection (dữ liệu đã lưu sau đó được ghép vào câu lệnh khác). NoSQL có injection qua toán tử, ví dụ MongoDB nhận object {\"$ne\": null} thay vì chuỗi.",
    explanation: [
      "ORDER BY ${sort}: tham số chỉ thay được giá trị, không thay được định danh. Phải ánh xạ input sang whitelist (\"newest\" thành \"created_at DESC\"). Tương tự cho tên cột lọc động trong màn hình báo cáo.",
      "Second-order: tên người dùng như x' OR '1'='1 được lưu an toàn bằng prepared statement, nhưng một job báo cáo về sau ghép tên đó vào câu SQL động thì bị tấn công. Mọi dữ liệu, kể cả lấy từ DB của chính bạn, đều phải tham số hóa khi đưa vào câu lệnh.",
      "LIKE: tham số hóa chặn được injection nhưng người dùng vẫn đưa vào % và _ để quét toàn bảng (DoS) hay khớp ngoài ý muốn. Cần escape ký tự đại diện khi tìm kiếm theo chuỗi chính xác.",
      "NoSQL: Express phân tích ?user[$ne]= thành object, truyền thẳng vào db.users.find({ user: req.query.user }) là bỏ qua điều kiện. Validate kiểu dữ liệu (phải là chuỗi) trước khi dùng, và tắt các toán tử như $where hay biểu thức JavaScript phía server.",
    ],
    example: "// Whitelist cho sắp xếp động\nconst SORTS = { newest: \"created_at DESC\", price_asc: \"price ASC\" };\nconst order = SORTS[req.query.sort] ?? SORTS.newest;\ndb.query(`SELECT id, name FROM products WHERE category_id = $1 ORDER BY ${order} LIMIT 50`, [categoryId]);",
    followUps: [
      {
        question: "Escape thủ công input (thay ' bằng '') có đủ an toàn không?",
        answer: "Không nên dựa vào. Escape phụ thuộc DB, bộ ký tự, chế độ (ví dụ NO_BACKSLASH_ESCAPES của MySQL), và dễ sót trường hợp như số không có nháy. Tham số hóa tách dữ liệu khỏi câu lệnh ở mức giao thức, nên an toàn tận gốc.",
      },
      {
        question: "Least privilege ở DB giúp giảm thiệt hại SQL injection thế nào?",
        answer: "Ứng dụng kết nối bằng user chỉ có quyền cần thiết (không DROP, không đọc bảng của service khác, không đọc file hệ thống). Khi có injection, kẻ tấn công bị giới hạn trong phạm vi đó. Tách user chỉ đọc cho các luồng báo cáo.",
      },
      {
        question: "Tìm SQL injection trong code review thế nào cho nhanh?",
        answer: "Tìm các chỗ ghép chuỗi hay template string có chứa SELECT, WHERE, ORDER BY, các lời gọi raw hay native query của ORM, và query được tạo trong vòng lặp. SAST (Semgrep, CodeQL) có rule sẵn cho những mẫu này, nên đưa vào CI.",
      },
    ],
  },
  {
    id: "security-middle-06",
    level: "middle",
    section: "Injection & dữ liệu đầu vào",
    topics: ["xss", "csp", "output-encoding"],
    question: "Backend có trách nhiệm gì trong việc chống XSS, kể cả khi chỉ trả JSON cho một SPA?",
    answer: "XSS là lỗi khi dữ liệu không tin cậy được trình duyệt hiểu thành mã. Backend phải: trả đúng Content-Type (application/json, không phải text/html), mã hóa đầu ra đúng ngữ cảnh khi render HTML phía server, làm sạch HTML do người dùng nhập bằng thư viện chuyên dụng, đặt Content-Security-Policy và các header bảo mật, và cẩn thận với file do người dùng tải lên được phục vụ lại.",
    explanation: [
      "Validate đầu vào không đủ để chống XSS, vì cùng một chuỗi an toàn trong ngữ cảnh này lại nguy hiểm trong ngữ cảnh khác (HTML, thuộc tính, JavaScript, URL). Nguyên tắc là mã hóa theo ngữ cảnh lúc xuất ra. Template engine hiện đại tự escape theo mặc định, và lỗ hổng thường nằm ở chỗ tắt escape (|safe, v-html, dangerouslySetInnerHTML).",
      "JSON API vẫn có rủi ro: trả JSON với Content-Type text/html và trình duyệt render nó khi người dùng mở trực tiếp URL. Hãy đặt X-Content-Type-Options: nosniff để trình duyệt không đoán kiểu nội dung. Dữ liệu do người dùng nhập mà SPA chèn vào DOM bằng innerHTML là XSS lưu trữ (stored XSS), và backend là nơi lưu payload đó.",
      "Khi cần cho phép HTML (bình luận có định dạng, nội dung CMS), làm sạch bằng thư viện có allowlist (DOMPurify, OWASP Java HTML Sanitizer, bluemonday cho Go). Không tự viết regex để lọc thẻ script, vì có vô số cách vượt qua.",
      "CSP là lớp phòng thủ chiều sâu: chặn script inline và script từ nguồn lạ, nên khi có lỗ hổng XSS, kẻ tấn công khó thực thi mã. CSP dùng nonce hay hash và strict-dynamic hiệu quả hơn allowlist theo domain. Cookie phiên HttpOnly giảm thiệt hại vì script độc không đọc được cookie, nhưng vẫn gửi request thay mặt người dùng được.",
    ],
    followUps: [
      {
        question: "Ảnh SVG do người dùng tải lên có thể gây XSS thế nào?",
        answer: "SVG là XML có thể chứa thẻ script và trình xử lý sự kiện. Nếu được phục vụ từ cùng domain với Content-Type image/svg+xml và người dùng mở trực tiếp, script chạy trong origin của ứng dụng. Phục vụ file người dùng từ domain riêng, đặt Content-Disposition: attachment hoặc CSP chặt cho domain đó, hoặc chuyển đổi SVG sang PNG.",
      },
      {
        question: "Nên lưu dữ liệu đã escape vào DB hay escape lúc xuất ra?",
        answer: "Lưu dữ liệu gốc và escape lúc xuất ra theo đúng ngữ cảnh. Escape trước khi lưu khiến dữ liệu sai lệch (bị escape hai lần, hỏng khi dùng cho email, PDF, API khác) và vẫn không an toàn cho mọi ngữ cảnh.",
      },
      {
        question: "Các header bảo mật nào nên có cho một web app?",
        answer: "Content-Security-Policy, Strict-Transport-Security (HSTS), X-Content-Type-Options: nosniff, Referrer-Policy, frame-ancestors trong CSP (hay X-Frame-Options) để chống clickjacking, và Permissions-Policy để tắt tính năng trình duyệt không dùng.",
      },
    ],
  },
  {
    id: "security-middle-07",
    level: "middle",
    section: "Injection & dữ liệu đầu vào",
    topics: ["file-upload", "path-traversal", "command-injection"],
    question: "Thiết kế chức năng upload và xử lý file (ảnh đại diện, tài liệu) an toàn: có những rủi ro nào, kể cả path traversal và command injection khi xử lý file?",
    answer: "Rủi ro: file độc giả dạng (kiểm tra theo đuôi hay Content-Type do client gửi), tên file chứa ../ ghi đè file hệ thống, file khổng lồ hay zip bomb làm cạn tài nguyên, thư viện xử lý ảnh có lỗ hổng, ghép tên file vào lệnh shell, và phục vụ lại file làm XSS. Cách làm: giới hạn kích thước, kiểm tra kiểu theo nội dung, tự đặt tên file, lưu ở object storage riêng, xử lý trong môi trường cô lập, và không bao giờ đưa input vào shell.",
    explanation: [
      "Không tin tên file gốc: tạo tên mới (UUID), lưu tên gốc như metadata đã được làm sạch. Nếu bắt buộc ghép đường dẫn, chuẩn hóa đường dẫn tuyệt đối rồi kiểm tra nó vẫn nằm trong thư mục gốc cho phép. Lưu ý giải nén zip cũng có path traversal (zip slip) khi tên mục trong file nén chứa ../.",
      "Kiểm tra kiểu bằng magic bytes, và với ảnh thì giải mã rồi mã hóa lại (re-encode), đồng thời loại metadata EXIF (có thể chứa GPS). Giới hạn kích thước ở cả reverse proxy lẫn ứng dụng, và giới hạn số pixel trước khi giải mã để chống 'decompression bomb' (ảnh vài KB nhưng giải mã ra hàng chục GB).",
      "Command injection: gọi exec(\"convert \" + filename + \" out.png\") cho phép tên file như a.png; rm -rf / chạy lệnh tùy ý. Dùng API truyền mảng đối số không qua shell (exec.Command(\"convert\", name, ...) trong Go, ProcessBuilder trong Java), và tốt nhất là dùng thư viện thay vì gọi tiến trình ngoài. ImageMagick và ffmpeg có lịch sử lỗ hổng xử lý file, nên chạy chúng trong container cô lập, giới hạn tài nguyên và tắt các coder không cần.",
      "Lưu và phục vụ: upload thẳng lên object storage qua presigned URL (giảm tải cho server), bucket private, tải về qua URL có chữ ký ngắn hạn, từ domain riêng không chứa cookie phiên. Quét malware bất đồng bộ trước khi cho phép tải về với nội dung người dùng chia sẻ cho nhau.",
    ],
    example: String.raw`// Go: chặn path traversal khi bắt buộc dùng đường dẫn tương đối
base := "/srv/uploads"
p := filepath.Join(base, filepath.Clean("/"+userPath))
if !strings.HasPrefix(p, base+string(os.PathSeparator)) {
    return errors.New("invalid path")
}
// Không qua shell:
exec.CommandContext(ctx, "convert", p, "-resize", "256x256", outPath)`,
    followUps: [
      {
        question: "Presigned URL upload cần giới hạn những gì?",
        answer: "Thời hạn ngắn, đúng key do server tạo (không để client chọn đường dẫn), giới hạn Content-Type và kích thước bằng policy của upload, và sau khi upload xong server vẫn phải kiểm tra lại file trước khi đánh dấu là hợp lệ.",
      },
      {
        question: "Zip bomb là gì và phòng thế nào khi giải nén file người dùng gửi?",
        answer: "File nén vài KB giải nén ra hàng chục GB, hoặc lồng nhiều tầng. Giới hạn tổng dung lượng giải nén, số lượng mục, độ sâu lồng nhau, tỉ lệ nén, và giải nén theo luồng có kiểm tra trong lúc ghi, thay vì tin kích thước khai báo trong header của file.",
      },
      {
        question: "Vì sao nên phục vụ file người dùng từ một domain khác hẳn?",
        answer: "Nếu file độc (HTML, SVG) được mở trong domain chính, script chạy với origin của ứng dụng và truy cập được cookie, localStorage, API. Domain riêng (ví dụ usercontent.example-cdn.com) cô lập hoàn toàn khỏi phiên đăng nhập.",
      },
    ],
  },
  {
    id: "security-middle-08",
    level: "middle",
    section: "Injection & dữ liệu đầu vào",
    topics: ["csrf", "samesite", "cookies"],
    question: "CSRF xảy ra trong điều kiện nào? API dùng bearer token có cần chống CSRF không, và với cookie SameSite=Lax thì còn rủi ro gì?",
    answer: "CSRF xảy ra khi trình duyệt tự đính kèm thông tin xác thực (cookie) vào request do một site khác kích hoạt. API chỉ nhận bearer token trong header Authorization thì không bị, vì trang khác không đặt được header đó. Với cookie, SameSite=Lax chặn phần lớn trường hợp, nhưng vẫn còn rủi ro với request GET có tác dụng phụ, subdomain cùng site bị chiếm, và trình duyệt cũ, nên vẫn nên có CSRF token hay kiểm tra Origin cho thao tác thay đổi trạng thái.",
    explanation: [
      "Ví dụ kinh điển: trang của kẻ tấn công có form tự submit POST tới bank.com/transfer. Trình duyệt gửi kèm cookie phiên của nạn nhân, và server tưởng nạn nhân thực hiện. Kẻ tấn công không đọc được response, nhưng không cần đọc.",
      "SameSite=Lax không gửi cookie với POST cross-site, nhưng vẫn gửi với điều hướng GET cấp cao nhất. Endpoint GET /logout hay GET /delete?id= vẫn bị khai thác. 'Same site' tính theo domain đăng ký (eTLD+1), nên một subdomain bị chiếm hay chứa nội dung người dùng (blog.example.com) có thể gửi request được coi là cùng site.",
      "Biện pháp: phương thức GET không bao giờ thay đổi trạng thái, CSRF token đồng bộ hay double-submit cookie cho form, kiểm tra header Origin (hoặc Sec-Fetch-Site) cho request thay đổi trạng thái, và yêu cầu header tùy chỉnh (X-Requested-With) với API dùng cookie, vì header tùy chỉnh khiến request cross-site cần preflight CORS.",
      "Đăng nhập cũng cần chống CSRF (login CSRF): kẻ tấn công đăng nhập trình duyệt của nạn nhân vào tài khoản của chính họ, và nạn nhân vô tình lưu thông tin nhạy cảm vào tài khoản đó.",
    ],
    followUps: [
      {
        question: "CORS có chống được CSRF không?",
        answer: "Không trực tiếp. CORS chỉ quyết định trang khác có đọc được response hay không. Request 'đơn giản' (form POST) vẫn được gửi tới server kèm cookie mà không cần preflight. CORS chỉ giúp gián tiếp khi bạn yêu cầu header tùy chỉnh hay Content-Type JSON, vì chúng kích hoạt preflight.",
      },
      {
        question: "Double-submit cookie hoạt động thế nào?",
        answer: "Server đặt một cookie chứa token ngẫu nhiên, client đọc cookie đó và gửi lại trong header hay field. Server kiểm tra hai giá trị khớp nhau. Trang khác không đọc được cookie của domain bạn nên không đặt được header đúng. Nên ký token hoặc gắn với phiên để chống trường hợp kẻ tấn công ghi được cookie qua subdomain.",
      },
      {
        question: "Sec-Fetch-Site giúp gì?",
        answer: "Trình duyệt hiện đại gửi header này với giá trị same-origin, same-site, cross-site hay none. Server có thể từ chối request thay đổi trạng thái có giá trị cross-site. Đây là cách chống CSRF đơn giản theo mô hình 'resource isolation policy', nên kết hợp với cơ chế khác cho trình duyệt cũ.",
      },
    ],
  },
  {
    id: "security-senior-06",
    level: "senior",
    section: "Injection & dữ liệu đầu vào",
    topics: ["ssrf", "cloud-metadata", "webhooks"],
    question: "SSRF là gì? Tính năng nào trong backend hay gây SSRF, vì sao nó đặc biệt nguy hiểm trên cloud, và phòng chống đúng cách ra sao (kể cả DNS rebinding)?",
    answer: "SSRF là khi kẻ tấn công khiến server gửi request tới đích do họ chọn: dịch vụ nội bộ, cloud metadata (169.254.169.254) để lấy credential, hay quét mạng nội bộ. Hay gặp ở webhook, xem trước link, import từ URL, tải ảnh từ URL, chuyển đổi tài liệu, và các tham số chứa URL. Phòng chống bằng allowlist đích khi có thể, phân giải DNS rồi kiểm tra và kết nối tới chính IP đã kiểm tra, chặn dải private và link-local, không tự động theo redirect, và cô lập mạng của thành phần gọi ra ngoài.",
    explanation: [
      "Trên cloud, metadata service trả về credential tạm thời của role gắn với máy chủ. Vụ lộ dữ liệu Capital One năm 2019 bắt nguồn từ SSRF lấy credential qua metadata rồi đọc S3. AWS IMDSv2 yêu cầu lấy token bằng PUT kèm header và giới hạn hop, giảm mạnh rủi ro này. Hãy bắt buộc IMDSv2 và hạn chế quyền của role.",
      "Kiểm tra URL bằng chuỗi (chặn chữ 'localhost') luôn thất bại: có vô số cách biểu diễn IP (2130706433, 0x7f000001, [::ffff:127.0.0.1]), domain trỏ về IP nội bộ, redirect từ một URL công khai sang URL nội bộ. Phải kiểm tra IP thực tế sau khi phân giải.",
      "DNS rebinding: domain của kẻ tấn công trả IP công khai lúc bạn kiểm tra, rồi trả 127.0.0.1 lúc thư viện HTTP phân giải lại để kết nối. Cách đúng là phân giải một lần, kiểm tra IP, rồi kết nối thẳng tới IP đó (đặt Host hay SNI đúng). Nhiều ngôn ngữ cho phép gắn hàm kiểm tra vào bước dial (Control trong net.Dialer của Go).",
      "Lớp phòng thủ mạng: chạy chức năng gọi URL ngoài trong một service hay proxy egress riêng, không có đường mạng tới hệ thống nội bộ, chỉ đi ra internet. Đây là biện pháp mạnh nhất vì không phụ thuộc vào việc code kiểm tra đúng mọi trường hợp.",
    ],
    example: String.raw`// Go: kiểm tra IP thật ngay lúc kết nối (chống DNS rebinding)
dialer := &net.Dialer{
    Timeout: 5 * time.Second,
    Control: func(network, address string, _ syscall.RawConn) error {
        host, _, _ := net.SplitHostPort(address)
        ip := net.ParseIP(host)
        if ip == nil || ip.IsLoopback() || ip.IsPrivate() || ip.IsLinkLocalUnicast() ||
            ip.IsLinkLocalMulticast() || ip.IsUnspecified() {
            return fmt.Errorf("blocked destination %s", host)
        }
        return nil
    },
}
client := &http.Client{
    Transport: &http.Transport{DialContext: dialer.DialContext},
    CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}`,
    followUps: [
      {
        question: "Blind SSRF là gì và còn nguy hiểm không khi kẻ tấn công không thấy response?",
        answer: "Server gửi request nhưng không trả nội dung về cho kẻ tấn công. Vẫn nguy hiểm: có thể kích hoạt hành động trên dịch vụ nội bộ nhận GET (admin endpoint không xác thực), quét cổng dựa vào thời gian phản hồi hay thông báo lỗi khác nhau, và khai thác các dịch vụ nội bộ có lỗ hổng.",
      },
      {
        question: "Ngoài http và https, còn scheme nào cần chặn?",
        answer: "file://, gopher://, dict://, ftp://, jar:// và các scheme mà thư viện hỗ trợ. Gopher từng được dùng để gửi lệnh tùy ý tới Redis hay SMTP nội bộ. Chỉ cho phép http và https một cách tường minh.",
      },
      {
        question: "Webhook do khách hàng cấu hình URL thì làm sao vừa cho phép tùy ý vừa an toàn?",
        answer: "Áp dụng toàn bộ kiểm tra IP như trên, gửi từ một nhóm worker cô lập mạng qua proxy egress, giới hạn thời gian và kích thước response, không theo redirect, và không trả nội dung response chi tiết về cho người cấu hình (chỉ status code).",
      },
    ],
  },
  {
    id: "security-senior-07",
    level: "senior",
    section: "Injection & dữ liệu đầu vào",
    topics: ["xxe", "redos", "parser-attacks", "denial-of-service"],
    question: "Những cuộc tấn công nào nhắm vào trình phân tích dữ liệu (parser) như XXE, billion laughs, ReDoS, JSON lồng sâu? Vì sao chúng nguy hiểm ngay cả khi logic nghiệp vụ đúng?",
    answer: "XXE: XML có external entity đọc file cục bộ (file:///etc/passwd) hay gọi URL nội bộ (SSRF). Billion laughs: entity lồng nhau nhân lên thành hàng GB trong bộ nhớ. ReDoS: regex có backtracking theo cấp số nhân, một chuỗi ngắn làm CPU bận hàng phút. JSON hay YAML lồng sâu hoặc khổng lồ gây tràn stack, hết bộ nhớ. Chúng xảy ra trước khi logic nghiệp vụ kịp chạy, nên validate ở tầng nghiệp vụ không bảo vệ được.",
    explanation: [
      "XML: tắt DTD và external entity trong parser (nhiều parser Java bật mặc định). XXE còn ẩn trong các định dạng dựa trên XML như DOCX, XLSX, SVG, SAML. Nếu không cần XML thì đừng chấp nhận nó. Endpoint JSON nào đó chấp nhận cả XML qua content negotiation là bề mặt tấn công bị bỏ quên.",
      "ReDoS: regex như ^(a+)+$ hay ^(\\w+\\s?)*$ với input 'aaaaaaaaaaaaaaaaaaaaaaa!' khiến engine backtracking thử 2^n cách. Trên Node.js, một request như vậy chặn cả event loop. Phòng tránh: tránh lượng từ lồng nhau, giới hạn độ dài input trước khi khớp regex, dùng engine không backtracking (RE2, regexp của Go, Rust regex), hoặc đặt timeout cho regex (.NET).",
      "Giới hạn ở tầng parser: kích thước body, độ sâu lồng nhau, số phần tử mảng, độ dài chuỗi, số field. Jackson có StreamReadConstraints (giới hạn độ sâu và độ dài từ bản 2.15), Go cần tự giới hạn bằng MaxBytesReader và kiểm tra sau khi decode. YAML có alias anchor (tương tự billion laughs) và có thể khởi tạo kiểu tùy ý, nên dùng chế độ an toàn.",
      "Nguyên tắc: mọi bộ phân tích input không tin cậy cần giới hạn tài nguyên tường minh (thời gian, bộ nhớ, độ sâu), và nên chạy với timeout ở mức request. Fuzzing parser tìm được rất nhiều lỗi loại này.",
    ],
    example: String.raw`// Java: tắt DTD và external entity cho DocumentBuilderFactory
DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
f.setFeature("http://xml.org/sax/features/external-general-entities", false);
f.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
f.setXIncludeAware(false);
f.setExpandEntityReferences(false);`,
    followUps: [
      {
        question: "Vì sao ReDoS đặc biệt nghiêm trọng với Node.js?",
        answer: "Node.js thực thi JavaScript trên một thread chính. Một regex chạy vài chục giây chặn toàn bộ event loop, mọi request khác của process đó đều treo. Chỉ vài request độc là đủ làm sập cả cluster.",
      },
      {
        question: "Phát hiện regex nguy hiểm trong codebase bằng cách nào?",
        answer: "Dùng công cụ phân tích tĩnh (eslint-plugin-security, recheck, safe-regex, Semgrep rules), tìm các mẫu lượng từ lồng nhau hay alternation chồng lấn, và fuzz các regex quan trọng. Đặc biệt kiểm tra regex validate email, URL, vì người ta hay tự viết chúng.",
      },
      {
        question: "Giới hạn kích thước body ở reverse proxy là đủ chưa?",
        answer: "Chưa. Payload nhỏ vẫn có thể gây hại: 100KB JSON lồng 50.000 tầng làm tràn stack, chuỗi 50 ký tự gây ReDoS, XML 1KB với billion laughs. Cần giới hạn cả về cấu trúc và thời gian xử lý, không chỉ về số byte.",
      },
    ],
  },

  // ---------- 4. Bảo mật API & chống lạm dụng ----------
  {
    id: "security-middle-09",
    level: "middle",
    section: "Bảo mật API & chống lạm dụng",
    topics: ["mass-assignment", "data-exposure", "bopla"],
    question: "Mass assignment và lộ dữ liệu quá mức (excessive data exposure) xảy ra thế nào trong API? Vì sao 'trả entity rồi để frontend lọc' là nguy hiểm?",
    answer: "Mass assignment: API bind toàn bộ JSON vào model, nên người dùng gửi thêm field không được phép (role, is_verified, balance, owner_id) và chúng được lưu. Lộ dữ liệu quá mức: API trả nguyên entity gồm cả field nhạy cảm (password_hash, email người khác, ghi chú nội bộ), trông cậy frontend chỉ hiển thị phần cần thiết. Cả hai đều do thiếu ranh giới giữa model nội bộ và hợp đồng API. Cách sửa là DTO tường minh cho input và output.",
    explanation: [
      "Frontend không phải ranh giới bảo mật: bất kỳ ai cũng xem được response đầy đủ trong DevTools hay gọi API trực tiếp. Một trang hồ sơ công khai trả về email, số điện thoại, địa chỉ của người dùng dù UI chỉ hiển thị tên là lỗ hổng rò rỉ dữ liệu cá nhân.",
      "Thêm cột mới vào bảng (ví dụ internal_risk_score) tự động lộ ra mọi API trả entity, nếu entity được serialize thẳng. Đây là lý do DTO cho response là bắt buộc chứ không phải 'thừa thãi'.",
      "Input DTO chỉ chứa field người dùng được phép đặt, theo từng thao tác (tạo, sửa) và theo vai trò. Field chỉ admin được sửa đi qua endpoint riêng có kiểm tra quyền. Bật chế độ từ chối field lạ (DisallowUnknownFields, FAIL_ON_UNKNOWN_PROPERTIES) cho API nội bộ quan trọng để phát hiện sớm.",
      "GraphQL làm vấn đề này rõ hơn: mọi field trong schema đều truy vấn được, nên phải phân quyền theo field (ai được xem email) chứ không chỉ theo type.",
    ],
    followUps: [
      {
        question: "Làm sao kiểm tra tự động rằng API không trả field nhạy cảm?",
        answer: "Viết test snapshot hay contract cho response (danh sách field cố định), dùng schema OpenAPI làm hợp đồng và kiểm tra response khớp schema trong test, và có rule quét tên field nguy hiểm (password, secret, token, hash) trong response.",
      },
      {
        question: "Vì sao chỉ đánh dấu field @JsonIgnore trên entity là cách mong manh?",
        answer: "Phải nhớ đánh dấu mọi field nhạy cảm mới, và cùng một entity có thể cần hiển thị khác nhau cho người dùng thường và admin. DTO theo từng ngữ cảnh làm rõ chính xác dữ liệu nào ra ngoài, và mặc định là không lộ gì.",
      },
      {
        question: "Người dùng sửa giá trong request đặt hàng thì sao?",
        answer: "Server không bao giờ tin giá, tổng tiền, giảm giá do client gửi. Chỉ nhận id sản phẩm và số lượng, rồi tính giá từ dữ liệu phía server tại thời điểm đặt hàng, và kiểm tra số lượng hợp lệ (dương, có giới hạn trên).",
      },
    ],
  },
  {
    id: "security-middle-10",
    level: "middle",
    section: "Bảo mật API & chống lạm dụng",
    topics: ["abuse", "credential-stuffing", "enumeration", "bots"],
    question: "Ngoài các lỗ hổng kỹ thuật, API thường bị lạm dụng theo những cách nào (dò tài khoản, credential stuffing, scraping, spam OTP)? Thiết kế lớp chống lạm dụng ra sao?",
    answer: "Các dạng lạm dụng: dò email hay số điện thoại đã đăng ký, thử mật khẩu bị lộ hàng loạt, cào dữ liệu công khai với khối lượng lớn, spam SMS OTP để tiêu tiền của bạn (SMS pumping), tạo tài khoản ảo để lạm dụng khuyến mãi. Chống bằng nhiều lớp: rate limit theo nhiều khóa (IP, tài khoản, thiết bị, mục tiêu), phản hồi không tiết lộ thông tin, tín hiệu rủi ro và thử thách tăng dần, giới hạn chi phí, và giám sát bất thường.",
    explanation: [
      "Rate limit một chiều theo IP dễ bị vượt bằng botnet hay proxy dân cư với hàng nghìn IP. Kết hợp giới hạn theo đối tượng bị nhắm tới: số lần đăng nhập sai cho một tài khoản, số OTP gửi tới một số điện thoại, số tài khoản tạo từ một thiết bị.",
      "SMS pumping: kẻ tấn công kích hoạt gửi OTP tới hàng loạt số điện thoại cao cấp mà họ hưởng hoa hồng cước. Hóa đơn SMS tăng hàng chục nghìn USD qua đêm. Biện pháp: giới hạn theo quốc gia và tiền tố, ngân sách gửi theo giờ có cảnh báo, CAPTCHA trước khi gửi OTP, và ưu tiên phương thức không dùng SMS.",
      "Phản hồi đồng nhất: 'nếu email tồn tại, chúng tôi đã gửi hướng dẫn' cho chức năng quên mật khẩu. Thời gian phản hồi giống nhau (không trả lời nhanh hơn khi tài khoản không tồn tại).",
      "Thử thách tăng dần theo rủi ro: request bình thường đi qua ngay, tín hiệu đáng ngờ (IP từ data center, thiết bị mới, tốc độ cao) thì yêu cầu CAPTCHA hay xác minh thêm, rủi ro cao thì chặn và cảnh báo. Ghi log đầy đủ để phân tích và điều chỉnh quy tắc theo thời gian.",
    ],
    followUps: [
      {
        question: "Làm sao phát hiện credential stuffing khi mỗi IP chỉ thử vài lần?",
        answer: "Theo dõi ở mức tổng thể: tỉ lệ đăng nhập thất bại toàn hệ thống tăng đột biến, nhiều tài khoản khác nhau bị thử từ cùng dấu vân tay thiết bị hay user agent, nhiều đăng nhập thành công từ IP data center. Phản ứng bằng thử thách diện rộng tạm thời và buộc MFA hay reset cho tài khoản bị đăng nhập đáng ngờ.",
      },
      {
        question: "Có nên chặn scraping hoàn toàn không?",
        answer: "Không thể chặn tuyệt đối dữ liệu công khai. Mục tiêu là làm scraping đắt và chậm: rate limit, phân trang có giới hạn, không lộ id tuần tự, yêu cầu đăng nhập cho dữ liệu giá trị cao, và phát hiện mẫu truy cập bất thường. Đồng thời cân nhắc cung cấp API chính thức có giới hạn cho đối tác.",
      },
      {
        question: "Khuyến mãi 'tặng tiền cho tài khoản mới' bị lạm dụng thì xử lý ở tầng kỹ thuật nào?",
        answer: "Kết hợp xác minh danh tính mạnh hơn (số điện thoại, thẻ, KYC), giới hạn theo thiết bị và phương thức thanh toán, độ trễ trước khi tiền khuyến mãi có thể rút, và mô hình phát hiện cụm tài khoản liên quan. Đây là bài toán chống gian lận, cần phối hợp với nghiệp vụ.",
      },
    ],
  },
  {
    id: "security-senior-08",
    level: "senior",
    section: "Bảo mật API & chống lạm dụng",
    topics: ["business-logic", "race-condition", "double-spend"],
    question: "Lỗ hổng logic nghiệp vụ (business logic flaw) là gì? Phân tích các ví dụ như dùng một mã giảm giá nhiều lần qua race condition, số lượng âm, hay bỏ qua bước trong quy trình, và cách phòng tránh.",
    answer: "Đó là lỗi trong cách hệ thống thực thi quy tắc nghiệp vụ, không phải lỗi kỹ thuật như injection. Công cụ quét tự động thường không thấy. Ví dụ: gửi 20 request đồng thời để dùng một voucher 20 lần (kiểm tra rồi ghi không nguyên tử), đặt số lượng -1 để được hoàn tiền, gọi thẳng bước 'xác nhận đơn' mà bỏ qua bước thanh toán. Phòng tránh bằng ràng buộc nguyên tử trong DB, state machine kiểm tra ở server, validate theo ngữ nghĩa nghiệp vụ, và thiết kế có tư duy kẻ tấn công.",
    explanation: [
      "Race condition với voucher: code kiểm tra 'voucher chưa dùng' rồi ghi 'đã dùng'. 20 request đến cùng lúc đều thấy chưa dùng. Cách sửa: cập nhật nguyên tử UPDATE vouchers SET used = true WHERE code = ? AND used = false rồi kiểm tra số hàng bị ảnh hưởng, hoặc unique constraint trên (voucher_id, user_id), hoặc khóa hàng. Công cụ như Burp Turbo Intruder gửi request đồng thời chính xác để kiểm tra lỗi này.",
      "State machine: mỗi đơn hàng có trạng thái, và server chỉ cho phép chuyển trạng thái hợp lệ (PENDING_PAYMENT → PAID → SHIPPED). Endpoint xác nhận kiểm tra trạng thái hiện tại thay vì tin rằng client đã đi đúng thứ tự. Kết hợp với điều kiện trạng thái ngay trong câu UPDATE để chống race.",
      "Validate ngữ nghĩa: số lượng phải là số nguyên dương có giới hạn trên, số tiền trong khoảng hợp lý, tiền tệ khớp, không được chuyển tiền cho chính mình nếu điều đó tạo lợi thế, làm tròn có quy tắc rõ ràng (lỗi làm tròn lặp lại hàng triệu lần là có tiền).",
      "Quy trình phát hiện: threat modeling cho từng luồng có giá trị (thanh toán, khuyến mãi, điểm thưởng, chuyển khoản), hỏi 'nếu gọi hai lần cùng lúc thì sao, nếu bỏ bước này thì sao, nếu giá trị âm hay cực lớn thì sao'. Kết hợp với giám sát nghiệp vụ (số voucher dùng mỗi phút, tỉ lệ hoàn tiền) để phát hiện khai thác.",
    ],
    example: String.raw`-- Nguyên tử: chỉ một request thắng
UPDATE vouchers
SET redeemed_by = $1, redeemed_at = now()
WHERE code = $2 AND redeemed_by IS NULL AND expires_at > now();
-- rowCount = 0 => voucher đã dùng hoặc hết hạn`,
    followUps: [
      {
        question: "Vì sao dùng Redis lock hay mutex trong process không đủ để chống double-spend?",
        answer: "Mutex trong process không có tác dụng khi có nhiều instance. Redis lock có thể mất khi failover hay hết hạn giữa chừng. Đảm bảo tính đúng nên nằm ở nơi lưu sự thật (ràng buộc unique, điều kiện trong UPDATE, transaction có khóa hàng), còn lock chỉ là tối ưu.",
      },
      {
        question: "Kiểm thử race condition trong CI bằng cách nào?",
        answer: "Viết test bắn N request đồng thời (dùng barrier để chúng xuất phát cùng lúc) vào cùng tài nguyên, và kiểm tra bất biến nghiệp vụ sau đó (voucher chỉ dùng một lần, số dư không âm). Chạy với DB thật, không phải mock, vì mock không tái hiện được hành vi khóa.",
      },
      {
        question: "Giám sát nghiệp vụ giúp phát hiện khai thác logic như thế nào?",
        answer: "Đặt metric và cảnh báo cho các chỉ số không thể tăng bất thường nếu hệ thống đúng: tổng giảm giá mỗi giờ, số lần dùng mỗi mã, tỉ lệ đơn có giá trị âm hoặc bằng không, chênh lệch đối soát. Khai thác logic thường để lại dấu vết trong số liệu kinh doanh trước khi ai đó đọc log.",
      },
    ],
  },
  {
    id: "security-senior-09",
    level: "senior",
    section: "Bảo mật API & chống lạm dụng",
    topics: ["webhooks", "hmac", "replay-attack"],
    question: "Thiết kế webhook an toàn ở cả hai chiều: nhận webhook từ bên thứ ba (ví dụ cổng thanh toán) và gửi webhook cho khách hàng của bạn.",
    answer: "Nhận: xác minh chữ ký HMAC trên raw body kèm timestamp bằng so sánh thời gian hằng, từ chối nếu timestamp quá cũ (chống replay), xử lý idempotent theo event id, và với thông tin quan trọng thì gọi lại API của nhà cung cấp để xác nhận trạng thái thay vì tin hoàn toàn nội dung webhook. Gửi: ký mọi payload, cho phép xoay vòng secret, gửi từ worker cô lập (chống SSRF), retry có backoff và giới hạn, và cung cấp công cụ xem lại hay gửi lại.",
    explanation: [
      "Chữ ký phải tính trên body nguyên bản. Nếu framework parse JSON rồi serialize lại, thứ tự key hay khoảng trắng đổi và chữ ký không khớp. Đọc raw bytes trước khi parse. Chuỗi được ký nên gồm timestamp và body (t.body), để kẻ tấn công không sửa được timestamp mà giữ nguyên chữ ký.",
      "Chống replay: từ chối webhook có timestamp lệch quá 5 phút, và lưu event id đã xử lý (vì cùng một event có thể được gửi lại hợp lệ khi bên gửi retry). So sánh chữ ký bằng hàm thời gian hằng (hmac.Equal, MessageDigest.isEqual) để tránh lộ thông tin qua thời gian so sánh.",
      "Endpoint nhận webhook nên trả 2xx nhanh rồi xử lý bất đồng bộ qua queue, vì bên gửi thường có timeout ngắn và sẽ retry, gây xử lý trùng. Đừng thực hiện hành động giá trị cao (giao hàng, cộng tiền) chỉ dựa trên nội dung webhook, mà nên gọi API của nhà cung cấp để lấy trạng thái giao dịch chính thức.",
      "Chiều gửi: mỗi khách hàng một secret, hỗ trợ hai secret song song khi xoay vòng, header chứa phiên bản chữ ký. URL đích do khách hàng nhập là bề mặt SSRF, nên dùng proxy egress và kiểm tra IP. Có bảng theo dõi lần gửi, retry với exponential backoff trong khoảng 24–72 giờ, tự động tạm dừng endpoint lỗi liên tục, và thông báo cho khách hàng.",
    ],
    example: "// Node: xác minh webhook (raw body, timestamp, so sánh thời gian hằng)\nconst [t, sig] = parseHeader(req.headers[\"x-signature\"]); // \"t=1732780000,v1=ab12...\"\nif (Math.abs(Date.now() / 1000 - Number(t)) > 300) return res.sendStatus(400);\nconst expected = crypto.createHmac(\"sha256\", secret).update(`${t}.`).update(rawBody).digest();\nif (!crypto.timingSafeEqual(expected, Buffer.from(sig, \"hex\"))) return res.sendStatus(401);\nawait queue.add(\"payment-event\", { eventId: payload.id }); // xử lý idempotent sau\nres.sendStatus(200);",
    followUps: [
      {
        question: "Vì sao phải so sánh chữ ký bằng hàm thời gian hằng?",
        answer: "Phép so sánh chuỗi thường dừng ngay ở byte khác đầu tiên, nên thời gian phản hồi lộ ra bao nhiêu byte đầu đã đúng. Với đủ số lần thử và đo đạc, kẻ tấn công có thể đoán dần chữ ký. Hàm thời gian hằng luôn so sánh hết mọi byte.",
      },
      {
        question: "Chỉ cho phép IP của nhà cung cấp gửi webhook có thay được chữ ký không?",
        answer: "Không nên thay, chỉ nên bổ sung. Dải IP thay đổi, có thể dùng chung hạ tầng cloud với người khác, và proxy hay load balancer có thể làm sai IP nguồn. Chữ ký xác thực chính nội dung nên là cơ chế chính.",
      },
      {
        question: "Webhook đến sai thứ tự (payment.succeeded đến trước payment.created) thì xử lý thế nào?",
        answer: "Đừng giả định thứ tự. Dùng timestamp hay version trong event để bỏ qua cập nhật cũ hơn trạng thái hiện tại, cho phép tạo bản ghi từ bất kỳ event nào đến trước, hoặc lấy trạng thái đầy đủ từ API của nhà cung cấp mỗi khi nhận event.",
      },
    ],
  },
  {
    id: "security-senior-10",
    level: "senior",
    section: "Bảo mật API & chống lạm dụng",
    topics: ["api-keys", "credential-design", "secret-scanning"],
    question: "Thiết kế hệ thống API key cho khách hàng (như Stripe hay GitHub): định dạng key, cách lưu trữ, phạm vi quyền, xoay vòng và phát hiện khi key bị lộ.",
    answer: "Key ngẫu nhiên đủ entropy (từ 32 byte), có tiền tố dễ nhận biết (sk_live_, ghp_) và checksum để công cụ quét phát hiện được. Server chỉ lưu hash, hiển thị key đầy đủ một lần duy nhất, kèm phần đầu để người dùng nhận diện. Mỗi key có scope tối thiểu, môi trường (test/live), có thể có giới hạn IP, ngày hết hạn. Cho phép nhiều key song song để xoay vòng không downtime, tham gia chương trình secret scanning của GitHub để được báo khi key bị commit công khai.",
    explanation: [
      "Lưu hash: key có entropy cao nên SHA-256 là đủ (không cần bcrypt chậm như mật khẩu, vì không thể dò ngược). Tra cứu bằng hash nên nhanh. Lộ DB không làm lộ key dùng được. Lưu kèm prefix ngắn (vài ký tự đầu) để hiển thị trong dashboard ('sk_live_4f3a...').",
      "Tiền tố có hai lợi ích: người dùng biết ngay key thuộc dịch vụ nào và loại gì (test hay live, secret hay publishable), và các công cụ quét bí mật (GitHub secret scanning, gitleaks) có thể nhận diện chính xác với tỉ lệ dương tính giả thấp. Checksum nhúng trong key giúp loại nhanh chuỗi ngẫu nhiên trước khi tra DB.",
      "Phạm vi quyền: key chỉ đọc, key cho một tài nguyên cụ thể, key restricted. Key bị lộ có scope hẹp thì thiệt hại nhỏ. Ghi lại lần dùng cuối của mỗi key để người dùng xóa key không còn dùng.",
      "Khi key bị lộ: cơ chế thu hồi tức thì qua dashboard và API, thông báo chủ động khi phát hiện (qua đối tác secret scanning hay qua bất thường sử dụng), và audit log cho biết key đã được dùng làm gì để đánh giá thiệt hại.",
    ],
    followUps: [
      {
        question: "Vì sao không dùng bcrypt để băm API key như mật khẩu?",
        answer: "bcrypt chậm có chủ đích để chống dò mật khẩu yếu. API key là chuỗi ngẫu nhiên 256 bit, không thể dò, nên hash nhanh là đủ an toàn, và key được xác minh ở mỗi request nên hàm chậm sẽ làm tăng latency và tạo vector DoS.",
      },
      {
        question: "Publishable key (dùng ở frontend) khác secret key thế nào?",
        answer: "Publishable key được thiết kế để công khai, chỉ cho phép thao tác vô hại như tạo token thanh toán, và thường bị giới hạn theo domain. Secret key có toàn quyền và tuyệt đối không được đưa vào mã nguồn frontend hay ứng dụng di động.",
      },
      {
        question: "Hỗ trợ xoay vòng key không downtime cần những gì?",
        answer: "Cho phép tạo key mới trong khi key cũ vẫn hoạt động, hiển thị lần dùng cuối của mỗi key để người dùng biết khi nào hệ thống của họ đã chuyển hết sang key mới, rồi mới thu hồi key cũ. Một số dịch vụ cho đặt ngày hết hạn tự động cho key cũ.",
      },
    ],
  },

  // ---------- 5. Dữ liệu & secrets ----------
  {
    id: "security-middle-11",
    level: "middle",
    section: "Dữ liệu & secrets",
    topics: ["encryption-at-rest", "envelope-encryption", "kms"],
    question: "Mã hóa dữ liệu khi lưu trữ (at rest) thực sự bảo vệ trước mối đe dọa nào? Khi nào cần mã hóa ở mức field, và envelope encryption với KMS hoạt động ra sao?",
    answer: "Mã hóa đĩa hay mã hóa toàn DB (TDE) bảo vệ khi ổ đĩa, snapshot hay bản backup bị lấy cắp, nhưng không bảo vệ khi kẻ tấn công truy cập qua ứng dụng hay có quyền truy vấn DB, vì dữ liệu được giải mã tự động. Mã hóa ở mức field (số thẻ, CCCD, token bên thứ ba) giúp dữ liệu vẫn được bảo vệ khi DB bị đọc hay dump. Envelope encryption: dữ liệu được mã hóa bằng data key (DEK), DEK được mã hóa bằng master key (KEK) nằm trong KMS và không bao giờ rời khỏi đó.",
    explanation: [
      "Câu hỏi cốt lõi là 'bảo vệ trước ai'. Mã hóa đĩa là yêu cầu cơ bản và gần như miễn phí trên cloud, nhưng nhiều tổ chức nhầm tưởng nó bảo vệ trước SQL injection hay nhân viên có quyền truy vấn, và nó không làm được điều đó.",
      "Mã hóa field ở tầng ứng dụng: chỉ service cần đọc mới có quyền giải mã (qua quyền IAM với KMS), nên một bản dump DB hay một service khác đọc cùng bảng chỉ thấy bản mã. Đánh đổi: không tìm kiếm hay sắp xếp được theo field đó. Nếu cần tra cứu chính xác, lưu thêm blind index (HMAC của giá trị với khóa riêng).",
      "Envelope encryption: gọi KMS để lấy DEK (bản rõ và bản mã), dùng DEK rõ mã hóa dữ liệu bằng AES-GCM, lưu DEK đã mã hóa cạnh dữ liệu, rồi xóa DEK rõ khỏi bộ nhớ. Khi đọc, gửi DEK đã mã hóa cho KMS để giải mã. Như vậy chỉ gọi KMS một lần cho nhiều dữ liệu, master key không bao giờ rời KMS, và mọi lần giải mã đều có audit log.",
      "Xoay vòng: xoay KEK trong KMS chỉ cần mã hóa lại các DEK (nhỏ), không phải mã hóa lại toàn bộ dữ liệu. Ghi phiên bản khóa cùng bản mã. Crypto-shredding: mỗi người dùng một DEK, xóa DEK là xóa dữ liệu của họ ở mọi bản sao và backup.",
    ],
    followUps: [
      {
        question: "Blind index là gì và có rủi ro gì?",
        answer: "Là HMAC của giá trị (đã chuẩn hóa) với một khóa riêng, lưu cạnh bản mã để tra cứu chính xác (tìm theo email). Rủi ro: lộ tần suất (giá trị phổ biến có cùng index), và với tập giá trị nhỏ (giới tính, năm sinh) có thể dò ngược nếu khóa HMAC bị lộ. Chỉ nên dùng cho giá trị có độ đa dạng cao.",
      },
      {
        question: "Vì sao dùng AES-GCM thay vì AES-CBC hay ECB?",
        answer: "GCM là mã hóa có xác thực: phát hiện được bản mã bị sửa. CBC không có xác thực thì dễ bị padding oracle và sửa dữ liệu. ECB mã hóa các khối giống nhau thành bản mã giống nhau, làm lộ cấu trúc. Lưu ý không bao giờ dùng lại nonce với cùng khóa trong GCM.",
      },
      {
        question: "Khóa mã hóa có nên để trong biến môi trường không?",
        answer: "Không nên cho master key. Biến môi trường dễ lộ qua log, crash dump, /proc, công cụ debug. Master key nên ở KMS hay HSM, và ứng dụng chỉ có quyền yêu cầu KMS mã hóa hay giải mã DEK thông qua danh tính workload của nó.",
      },
    ],
  },
  {
    id: "security-middle-12",
    level: "middle",
    section: "Dữ liệu & secrets",
    topics: ["logging", "audit-log", "pii"],
    question: "Thiết kế logging và audit log an toàn: không được ghi gì, cần ghi gì cho audit, và làm sao để audit log không bị sửa?",
    answer: "Không ghi: mật khẩu, token, API key, header Authorization, cookie, số thẻ, dữ liệu cá nhân không cần thiết. Audit log ghi: ai (người dùng, service, IP), làm gì, trên tài nguyên nào, lúc nào, kết quả, kèm request id, cho các hành động nhạy cảm (đăng nhập, đổi quyền, xuất dữ liệu, thao tác admin). Chống sửa bằng lưu trữ chỉ ghi nối (WORM, object lock), tách quyền ghi khỏi quyền quản trị hệ thống, và chuỗi hash để phát hiện bị chèn hay xóa.",
    explanation: [
      "Log là nguồn rò rỉ dữ liệu phổ biến: log toàn bộ request body khi debug rồi quên tắt, log URL chứa token reset mật khẩu, log exception kèm câu SQL chứa dữ liệu khách hàng. Log thường được nhiều người truy cập hơn DB và được lưu lâu hơn. Hãy dùng cơ chế che (redact) tự động theo tên field và theo kiểu dữ liệu (kiểu Secret tự in ra ***).",
      "Log injection: ghi input của người dùng có ký tự xuống dòng có thể giả mạo dòng log mới, gây hiểu sai khi điều tra. Log có cấu trúc (JSON) xử lý vấn đề này tự nhiên vì giá trị được escape.",
      "Audit log khác log debug: có schema ổn định, đầy đủ, không được lấy mẫu, được giữ theo yêu cầu tuân thủ, và có thể dùng làm bằng chứng. Nên ghi qua một luồng riêng (event vào topic hay bảng chỉ ghi nối), không trộn lẫn với log ứng dụng có thể bị tắt hay lọc.",
      "Chống sửa: kẻ tấn công có quyền admin thường xóa dấu vết. Đẩy audit log ngay ra hệ thống ở tài khoản hay quyền quản trị khác, bật object lock hay chế độ chỉ ghi nối. Chuỗi hash (mỗi bản ghi chứa hash của bản ghi trước) cho phép phát hiện bản ghi bị xóa hay sửa ở giữa.",
    ],
    followUps: [
      {
        question: "Làm sao đảm bảo dữ liệu nhạy cảm không lọt vào log khi có hàng trăm lập trình viên?",
        answer: "Che tự động ở tầng thư viện logging (theo tên field như password, token, authorization), dùng kiểu dữ liệu đặc biệt cho bí mật, quét log mẫu định kỳ bằng công cụ phát hiện PII và bí mật, và có quy trình xử lý khi phát hiện (xóa log, xoay vòng bí mật bị lộ).",
      },
      {
        question: "Audit log có nên chứa giá trị trước và sau khi sửa không?",
        answer: "Thường là có cho dữ liệu quan trọng, để điều tra và khôi phục. Nhưng nếu giá trị là dữ liệu nhạy cảm thì audit log trở thành một kho dữ liệu nhạy cảm thứ hai, cần cùng mức bảo vệ và cùng chính sách xóa. Có thể chỉ ghi tên field đã đổi cho dữ liệu nhạy cảm nhất.",
      },
      {
        question: "Thời hạn lưu log nên quyết định thế nào?",
        answer: "Dựa trên yêu cầu pháp lý và tuân thủ (một số ngành yêu cầu nhiều năm cho audit log), nhu cầu điều tra sự cố (thường phát hiện xâm nhập sau hàng tháng), và nguyên tắc tối thiểu hóa dữ liệu. Log debug giữ ngắn, audit log giữ dài, và cả hai cần chính sách xóa tự động.",
      },
    ],
  },
  {
    id: "security-middle-16",
    level: "middle",
    section: "Dữ liệu & secrets",
    topics: ["pii", "data-minimization", "test-data", "masking"],
    question: "Copy dữ liệu production về môi trường dev hay staging để test có vấn đề gì? Làm sao vừa có dữ liệu thực tế để test vừa bảo vệ dữ liệu cá nhân?",
    answer: "Môi trường dev và staging thường có bảo mật yếu hơn hẳn (nhiều người truy cập, log chi tiết, mật khẩu mặc định, ít giám sát), nên dữ liệu thật ở đó dễ bị lộ, và thường vi phạm quy định bảo vệ dữ liệu cá nhân. Thay vào đó, dùng dữ liệu tổng hợp (synthetic), hoặc bản sao đã được ẩn danh hóa và che dữ liệu (masking) một cách nhất quán, giữ được phân phối và quan hệ giữa các bảng nhưng không còn thông tin định danh.",
    explanation: [
      "Rất nhiều vụ lộ dữ liệu bắt nguồn từ bản sao DB ở môi trường test: bucket backup để công khai, staging không bật xác thực, laptop của lập trình viên chứa bản dump. Dữ liệu đã rời khỏi môi trường được bảo vệ thì mọi biện pháp ở production đều vô nghĩa.",
      "Che dữ liệu nhất quán: cùng một email gốc luôn được thay bằng cùng một email giả (dùng HMAC với khóa riêng làm hạt giống), để quan hệ giữa các bảng và các phép JOIN vẫn đúng. Giữ định dạng (số điện thoại vẫn có dạng số điện thoại) để không làm hỏng validation. Xóa hay làm nhiễu các field tự do (ghi chú, địa chỉ) vì chúng chứa thông tin khó đoán trước.",
      "Ẩn danh hóa thật sự khó hơn tưởng: kết hợp ngày sinh, mã bưu chính và giới tính đủ để định danh phần lớn dân số. Dữ liệu đã che vẫn nên được coi là nhạy cảm ở mức nào đó.",
      "Nguyên tắc tối thiểu hóa dữ liệu áp dụng cho cả production: chỉ thu thập những gì cần, chỉ người và service cần mới truy cập được, che dữ liệu trên giao diện nội bộ (chỉ hiện 4 số cuối), và xóa theo chính sách. Dữ liệu không tồn tại thì không thể bị lộ.",
    ],
    followUps: [
      {
        question: "Khi cần debug một lỗi chỉ xảy ra với dữ liệu của một khách hàng cụ thể thì làm sao?",
        answer: "Debug ngay trên production qua công cụ có kiểm soát (truy cập tạm thời, có phê duyệt và audit), hoặc trích xuất đúng tập dữ liệu nhỏ cần thiết sau khi che, thay vì sao chép cả DB. Có sự đồng ý của khách hàng nếu chính sách yêu cầu.",
      },
      {
        question: "Pseudonymization khác anonymization thế nào?",
        answer: "Pseudonymization thay định danh bằng mã giả nhưng vẫn có thể liên kết ngược nếu có khóa hay bảng ánh xạ, nên dữ liệu vẫn là dữ liệu cá nhân theo GDPR. Anonymization làm cho việc định danh lại không còn khả thi một cách hợp lý, và khi đó dữ liệu không còn thuộc phạm vi điều chỉnh.",
      },
      {
        question: "Log và analytics có thuộc phạm vi tối thiểu hóa dữ liệu không?",
        answer: "Có. Event analytics hay log thường chứa user id, IP, URL có tham số, nội dung tìm kiếm. Cần xác định rõ field nào được gửi đi, gửi tới bên thứ ba nào, giữ bao lâu, và che hay băm định danh khi không cần định danh trực tiếp.",
      },
    ],
  },
  {
    id: "security-senior-11",
    level: "senior",
    section: "Dữ liệu & secrets",
    topics: ["secrets-management", "rotation", "dynamic-secrets"],
    question: "Quản lý vòng đời secret (mật khẩu DB, API key bên thứ ba, khóa ký) cho hệ thống nhiều service: lưu ở đâu, phân phối cho ứng dụng thế nào, xoay vòng không downtime, và loại bỏ hẳn secret dài hạn ra sao?",
    answer: "Lưu tập trung trong secret manager có kiểm soát truy cập và audit. Ứng dụng lấy secret bằng danh tính workload (IAM role, Kubernetes service account) thay vì một secret khác. Ưu tiên credential ngắn hạn hay động (Vault sinh DB user có TTL, IAM role thay access key, OIDC federation cho CI) để không còn gì dài hạn có thể lộ. Xoay vòng không downtime theo mô hình hai phiên bản cùng hợp lệ trong giai đoạn chuyển đổi.",
    explanation: [
      "Các vị trí secret hay bị lộ: commit vào git, biến môi trường hiển thị trong console của CI hay kubectl describe, image Docker (lớp image chứa file .env), log, ảnh chụp màn hình, tin nhắn chat. Kubernetes Secret mặc định chỉ được base64, không mã hóa, nên cần bật mã hóa etcd và giới hạn quyền đọc Secret bằng RBAC.",
      "Bài toán 'secret số 0': để lấy secret từ Vault thì cần một secret để xác thực với Vault. Giải pháp là danh tính do nền tảng cấp: pod chứng minh danh tính bằng service account token có ký (Kubernetes auth), máy ảo bằng metadata của cloud, CI bằng OIDC token của GitHub Actions. Không còn secret dài hạn cần phân phối.",
      "Xoay vòng không downtime: tạo secret mới, cập nhật để cả hai cùng hợp lệ (DB có hai user hay hai mật khẩu, API hỗ trợ hai key), triển khai ứng dụng dùng secret mới, xác minh không còn ai dùng secret cũ (qua log truy cập), rồi thu hồi. Ứng dụng nên tự nạp lại secret khi thay đổi thay vì cần restart.",
      "Credential động: Vault database secrets engine tạo user DB riêng cho mỗi instance với TTL vài giờ, tự thu hồi khi hết hạn. Lộ credential chỉ có giá trị trong thời gian ngắn, và audit biết chính xác instance nào đã làm gì.",
    ],
    followUps: [
      {
        question: "Secret bị commit lên repo public, việc đầu tiên phải làm là gì?",
        answer: "Thu hồi và xoay vòng secret ngay lập tức, coi như đã bị dùng (bot quét GitHub trong vài phút). Sau đó mới kiểm tra log truy cập để đánh giá secret đã bị dùng chưa, và xóa khỏi lịch sử git. Xóa commit mà không xoay vòng là vô ích vì bản sao đã tồn tại ở nơi khác.",
      },
      {
        question: "Vì sao file .env trong image Docker là rủi ro dù sau đó đã xóa ở bước build sau?",
        answer: "Mỗi lệnh trong Dockerfile tạo một lớp, và file đã thêm ở lớp trước vẫn nằm trong image dù lớp sau xóa nó. Ai pull được image là trích xuất được. Dùng BuildKit secret mount cho bí mật lúc build, và inject bí mật lúc chạy.",
      },
      {
        question: "Ứng dụng nên đọc secret một lần lúc khởi động hay đọc lại định kỳ?",
        answer: "Để hỗ trợ xoay vòng không restart, nên theo dõi thay đổi (file được mount và cập nhật bởi CSI driver, hoặc gọi lại secret manager theo chu kỳ có cache) và tạo lại connection pool hay client khi secret đổi. Ít nhất phải xử lý được lỗi xác thực bằng cách nạp lại secret rồi thử lại.",
      },
    ],
  },
  {
    id: "security-senior-12",
    level: "senior",
    section: "Dữ liệu & secrets",
    topics: ["cryptography", "randomness", "timing-attacks"],
    question: "Những lỗi mật mã nào hay gặp trong code backend thông thường: dùng random không an toàn, so sánh token thường, tự chế thuật toán, dùng lại nonce, dùng hash sai mục đích? Hậu quả của từng lỗi là gì?",
    answer: "Math.random, java.util.Random, math/rand đoán được, nên token sinh ra bằng chúng có thể bị dự đoán (phải dùng CSPRNG: crypto.randomBytes, SecureRandom, crypto/rand). So sánh token bằng == lộ thông tin qua thời gian. Tự chế mã hóa (XOR, base64, đảo chuỗi) không có bảo vệ gì. Dùng lại nonce trong AES-GCM làm lộ dữ liệu và cho phép giả mạo. Dùng MD5 hay SHA cho mật khẩu, hay hash thường thay cho HMAC để xác thực dữ liệu, mở ra tấn công dò hay length extension.",
    explanation: [
      "PRNG thông thường được tối ưu cho tốc độ và phân phối thống kê, có trạng thái nhỏ. Quan sát vài giá trị là đủ dựng lại trạng thái và dự đoán các giá trị sau. Token reset mật khẩu, session id, mã mời, OTP đều phải dùng CSPRNG của hệ điều hành.",
      "SHA-256(secret || message) để xác thực message bị tấn công length extension: kẻ tấn công thêm dữ liệu vào cuối message và tính được hash hợp lệ mà không cần biết secret. HMAC được thiết kế để tránh điều này. Đây là lý do chữ ký webhook dùng HMAC.",
      "Nonce trong GCM: dùng lại một nonce với cùng khóa cho hai bản rõ khác nhau làm lộ XOR của hai bản rõ, và nghiêm trọng hơn là lộ khóa xác thực, cho phép giả mạo bản mã. Dùng nonce ngẫu nhiên 96 bit với giới hạn số lần mã hóa trên mỗi khóa, hoặc dùng AES-GCM-SIV hay XChaCha20-Poly1305 với nonce dài hơn.",
      "Quy tắc chung: dùng thư viện mức cao (libsodium, Tink, mã hóa sẵn của KMS) thay vì tự ghép các thành phần mật mã cấp thấp, và có người chuyên môn review mọi đoạn code đụng tới mật mã.",
    ],
    followUps: [
      {
        question: "UUID v4 có dùng làm token bí mật được không?",
        answer: "UUID v4 có 122 bit ngẫu nhiên, và với hầu hết thư viện hiện đại thì được sinh từ CSPRNG, nên có thể đủ dùng. Nhưng đặc tả không bắt buộc CSPRNG, và UUID v1, v7 chứa thời gian nên đoán được một phần. An toàn nhất là sinh token chuyên dụng từ CSPRNG với 128–256 bit.",
      },
      {
        question: "Tấn công dựa trên thời gian (timing attack) qua mạng có thực tế không?",
        answer: "Có, dù khó hơn trong phòng thí nghiệm. Với đủ số lần đo và thống kê, chênh lệch micro giây có thể được phát hiện, nhất là khi kẻ tấn công ở cùng datacenter. Chi phí phòng tránh gần như bằng không (dùng hàm so sánh thời gian hằng), nên luôn nên làm.",
      },
      {
        question: "Khi nào nên dùng mã hóa bất đối xứng thay vì đối xứng trong ứng dụng?",
        answer: "Khi bên mã hóa không được phép giải mã: ví dụ client mã hóa dữ liệu bằng khóa công khai mà chỉ service xử lý có khóa riêng, hay ký dữ liệu để nhiều bên xác minh mà không ai giả mạo được. Với dữ liệu lớn, dùng mã hóa lai: bất đối xứng để bọc khóa đối xứng.",
      },
    ],
  },

  // ---------- 6. Supply chain & ứng phó sự cố ----------
  {
    id: "security-middle-13",
    level: "middle",
    section: "Supply chain & ứng phó sự cố",
    topics: ["dependencies", "sca", "supply-chain"],
    question: "Rủi ro từ dependency bên thứ ba gồm những gì (lỗ hổng đã biết, gói độc, typosquatting, maintainer bị chiếm tài khoản)? Quản lý dependency an toàn trong một dự án backend thế nào?",
    answer: "Rủi ro: lỗ hổng trong thư viện bạn dùng (Log4Shell), gói giả mạo có tên gần giống (typosquatting), gói hợp pháp bị chèn mã độc do maintainer bị chiếm tài khoản hay cố ý (event-stream, xz-utils), và dependency confusion (gói public trùng tên gói nội bộ). Quản lý bằng lockfile và phiên bản cố định, quét lỗ hổng tự động (SCA) trong CI, cập nhật thường xuyên có kiểm soát (Dependabot, Renovate), registry nội bộ hay proxy có kiểm soát, giảm số dependency, và SBOM để biết mình đang chạy gì.",
    explanation: [
      "Một ứng dụng thường có hàng trăm tới hàng nghìn dependency gián tiếp. Khi Log4Shell xảy ra, câu hỏi khó nhất của nhiều tổ chức là 'chúng ta có dùng log4j ở đâu không'. SBOM (CycloneDX, SPDX) sinh ra lúc build trả lời ngay câu hỏi đó.",
      "Lockfile (package-lock.json, go.sum, poetry.lock) đảm bảo build tái lập và chống việc một phiên bản bị thay thế âm thầm. Cài đặt trong CI nên dùng chế độ chặt (npm ci). Script cài đặt (postinstall) là nơi gói độc thường chạy mã, nên cân nhắc tắt chúng mặc định.",
      "Dependency confusion: nếu tên gói nội bộ @company/utils không được đăng ký trên registry công khai, kẻ tấn công đăng ký nó với phiên bản cao hơn và trình quản lý gói có thể lấy bản công khai. Phòng tránh bằng scope hay namespace thuộc sở hữu, và cấu hình registry để gói nội bộ chỉ lấy từ registry nội bộ.",
      "Cân bằng giữa cập nhật thường xuyên (vá lỗ hổng nhanh) và ổn định (tránh nhận bản độc mới phát hành): cho phép cập nhật tự động nhưng có độ trễ vài ngày với bản mới, có test đủ tốt để tự tin merge, và ưu tiên vá theo mức độ khai thác được thực tế (có đường code gọi tới chỗ lỗi không) thay vì chỉ theo điểm CVSS.",
    ],
    followUps: [
      {
        question: "Quét SCA báo 300 lỗ hổng thì ưu tiên thế nào?",
        answer: "Ưu tiên lỗ hổng đang bị khai thác thực tế (danh sách CISA KEV, điểm EPSS cao), nằm trong dependency có đường code được gọi tới (reachability analysis), và trong service hướng internet. Lỗ hổng trong dependency chỉ dùng cho test hay build ít nguy hiểm hơn. Đặt SLA theo mức độ để xử lý có hệ thống.",
      },
      {
        question: "Vụ backdoor xz-utils dạy gì về chuỗi cung ứng?",
        answer: "Kẻ tấn công kiên nhẫn nhiều năm xây dựng uy tín để trở thành maintainer, rồi chèn backdoor vào file build không có trong mã nguồn chính trên git. Bài học: tarball phát hành có thể khác mã nguồn, các dự án nhỏ do một người duy trì là điểm yếu, và build tái lập cùng việc đối chiếu nguồn có giá trị.",
      },
      {
        question: "Có nên tự vendor (sao chép mã nguồn) dependency vào repo không?",
        answer: "Vendor giúp build không phụ thuộc mạng và thấy rõ thay đổi khi cập nhật, nhưng việc cập nhật bản vá trở nên thủ công hơn và dễ bị bỏ quên. Với ngôn ngữ có lockfile và checksum tốt (Go modules), proxy hay registry nội bộ có cache thường là cân bằng tốt hơn.",
      },
    ],
  },
  {
    id: "security-middle-14",
    level: "middle",
    section: "Supply chain & ứng phó sự cố",
    topics: ["sast", "dast", "security-testing", "ci"],
    question: "SAST, DAST, SCA, secret scanning và pentest khác nhau thế nào, mỗi loại bắt được và bỏ sót loại lỗi nào, và nên đưa vào pipeline ra sao để không làm chậm team?",
    answer: "SAST phân tích mã nguồn (tìm mẫu như ghép chuỗi SQL, dùng API nguy hiểm), chạy sớm nhưng nhiều dương tính giả và không hiểu ngữ cảnh runtime. DAST tấn công ứng dụng đang chạy từ bên ngoài, tìm lỗi cấu hình và injection thật nhưng không thấy mã. SCA tìm lỗ hổng đã biết trong dependency. Secret scanning tìm bí mật trong mã và lịch sử git. Pentest do con người làm, tìm được lỗi logic và chuỗi khai thác mà công cụ bỏ sót. Đưa vào pipeline theo mức độ: nhanh và chính xác cao thì chặn PR, chậm hoặc nhiều nhiễu thì chạy định kỳ và tạo ticket.",
    explanation: [
      "Không công cụ tự động nào phát hiện tốt lỗi phân quyền (IDOR) hay lỗi logic nghiệp vụ, vì công cụ không biết 'người dùng A không được xem đơn của B'. Những lỗi này cần test do lập trình viên viết, threat modeling, và pentest.",
      "Chặn PR khi: secret scanning phát hiện bí mật (pre-commit và CI), SCA có lỗ hổng mức nghiêm trọng có bản vá, SAST với bộ rule được tinh chỉnh ít dương tính giả. Các rule nhiều nhiễu nên chạy ở chế độ cảnh báo, vì một công cụ chặn sai liên tục sẽ khiến team học cách bỏ qua mọi cảnh báo.",
      "DAST chạy trên môi trường staging theo lịch hay sau mỗi lần deploy, với tài khoản test cho nhiều vai trò để quét cả phần cần đăng nhập. Pentest định kỳ (hằng năm hay trước khi ra mắt tính năng lớn) và chương trình bug bounty cho sản phẩm trưởng thành.",
      "Giá trị lớn nhất đến từ việc biến phát hiện thành phòng ngừa: mỗi lỗi tìm được thì viết thêm rule SAST tùy chỉnh (Semgrep) hay test hồi quy, để loại lỗi đó không quay lại ở bất kỳ đâu trong codebase.",
    ],
    followUps: [
      {
        question: "Viết rule Semgrep tùy chỉnh có lợi gì so với dùng rule có sẵn?",
        answer: "Rule có sẵn không biết các API và quy ước riêng của bạn (hàm truy vấn không có điều kiện tenant, client HTTP nội bộ không đặt timeout). Rule tùy chỉnh mã hóa bài học từ sự cố thành kiểm tra tự động cho toàn codebase, với tỉ lệ dương tính giả thấp vì được viết đúng cho ngữ cảnh.",
      },
      {
        question: "IAST và RASP là gì?",
        answer: "IAST gắn agent vào ứng dụng trong lúc chạy test để theo dõi dữ liệu từ input tới các điểm nguy hiểm, kết hợp ưu điểm của SAST và DAST. RASP chạy trên production để phát hiện và chặn tấn công từ bên trong ứng dụng. Cả hai đều phụ thuộc ngôn ngữ và có chi phí hiệu năng.",
      },
      {
        question: "Khi pentest trả về một danh sách dài, xử lý thế nào để thật sự giảm rủi ro?",
        answer: "Đánh giá lại mức độ theo ngữ cảnh của bạn, sửa theo thứ tự rủi ro, và với mỗi lỗi hỏi 'nguyên nhân gốc là gì, còn chỗ nào khác có cùng lỗi không'. Sửa theo lớp (thêm kiểm tra phân quyền tập trung) thay vì chỉ vá đúng endpoint được báo, rồi yêu cầu kiểm tra lại.",
      },
    ],
  },
  {
    id: "security-senior-13",
    level: "senior",
    section: "Supply chain & ứng phó sự cố",
    topics: ["ci-cd-security", "slsa", "image-signing", "oidc"],
    question: "Pipeline CI/CD là mục tiêu tấn công hấp dẫn vì nắm quyền deploy lên production. Làm sao bảo vệ nó: quyền của runner, secret trong CI, action bên thứ ba, PR từ fork, và đảm bảo artifact được deploy đúng là thứ đã build từ mã đã review?",
    answer: "Thay secret dài hạn bằng OIDC federation tới cloud với quyền tối thiểu theo repo và nhánh. Ghim action bên thứ ba theo commit SHA. Không chạy workflow có secret cho PR từ fork (cẩn thận với pull_request_target). Tách quyền build và deploy, yêu cầu review và nhánh được bảo vệ. Ký artifact và image (Sigstore cosign), tạo provenance theo SLSA, và admission controller trong cluster chỉ cho chạy image đã được ký từ pipeline tin cậy.",
    explanation: [
      "Vụ Codecov (2021) và tj-actions/changed-files (2025) cho thấy một bước CI bị chiếm có thể đọc mọi secret của hàng nghìn repo. Ghim action bằng tag (v4) không đủ vì tag có thể bị trỏ lại, chỉ commit SHA là bất biến. Đặt quyền GITHUB_TOKEN mặc định chỉ đọc và cấp thêm quyền theo từng job.",
      "pull_request_target chạy với secret và quyền của repo gốc. Nếu workflow đó checkout và chạy mã từ PR của fork, bất kỳ ai cũng chiếm được secret chỉ bằng cách mở PR. Workflow cho PR từ bên ngoài phải chạy không có secret, và các bước cần secret chỉ chạy sau khi có người review.",
      "OIDC: CI xin token ngắn hạn từ nhà cung cấp danh tính của nền tảng CI, cloud xác minh các claim (repo, nhánh, môi trường) và cấp quyền tạm thời. Không còn access key dài hạn trong CI để lộ, và chính sách IAM có thể giới hạn 'chỉ nhánh main của repo X mới được deploy production'.",
      "Toàn vẹn artifact: build một lần, ký image kèm provenance (mã nguồn từ commit nào, build bởi workflow nào), deploy chính artifact đó qua các môi trường, và xác minh chữ ký khi deploy (Kyverno hay Sigstore policy-controller). Như vậy kẻ chiếm được registry hay push trực tiếp một image không thể chạy nó trên production.",
    ],
    followUps: [
      {
        question: "Self-hosted runner có rủi ro gì đặc biệt?",
        answer: "Runner tồn tại lâu dài có thể bị một job độc cài mã lại và ảnh hưởng tới các job sau (kể cả job của repo khác), và runner thường nằm trong mạng nội bộ có quyền rộng. Dùng runner tạm thời (mỗi job một máy mới), cô lập mạng, và không cho repo public dùng self-hosted runner.",
      },
      {
        question: "SLSA là gì?",
        answer: "Supply-chain Levels for Software Artifacts: khung mức độ đảm bảo về cách artifact được build, từ có provenance cơ bản tới build trên nền tảng được gia cố, không thể bị sửa bởi người dùng, có provenance được ký. Nó trả lời câu hỏi 'artifact này có thực sự được build từ mã nguồn và quy trình mà tôi tin tưởng không'.",
      },
      {
        question: "Ai được phép deploy production và làm sao kiểm soát?",
        answer: "Dùng môi trường được bảo vệ (environment protection rules) yêu cầu phê duyệt, chỉ cho deploy từ nhánh được bảo vệ đã qua review, tách danh tính deploy theo môi trường, và ghi audit đầy đủ. Quyền push thẳng lên production hay sửa pipeline nên rất hạn chế và có cảnh báo.",
      },
    ],
  },
  {
    id: "security-senior-14",
    level: "senior",
    section: "Supply chain & ứng phó sự cố",
    topics: ["incident-response", "breach", "forensics"],
    question: "Bạn phát hiện dấu hiệu hệ thống bị xâm nhập (ví dụ một access key bị dùng từ IP lạ để đọc S3). Quy trình ứng phó sự cố bảo mật diễn ra thế nào, và khác gì so với xử lý sự cố vận hành thông thường?",
    answer: "Các bước: xác nhận và phân loại mức độ, ngăn chặn (thu hồi credential, cô lập tài nguyên) đồng thời giữ lại bằng chứng, điều tra phạm vi (kẻ tấn công đã vào bằng đường nào, truy cập những gì, còn chỗ đứng nào khác không), loại bỏ và khôi phục, thông báo theo nghĩa vụ pháp lý và hợp đồng, rồi postmortem. Khác sự cố vận hành ở chỗ: có đối thủ chủ động phản ứng lại, bằng chứng phải được bảo toàn, việc trao đổi thông tin phải hạn chế, và có nghĩa vụ pháp lý về thời hạn thông báo.",
    explanation: [
      "Ngăn chặn so với điều tra là một đánh đổi: thu hồi key ngay thì cắt được truy cập nhưng có thể báo cho kẻ tấn công biết và họ dùng chỗ đứng khác. Với credential đang bị dùng để lấy dữ liệu, thường ưu tiên ngăn chặn ngay, đồng thời chụp snapshot đĩa, bộ nhớ, và xuất log trước khi thay đổi tài nguyên.",
      "Điều tra dựa trên log có sẵn trước sự cố: CloudTrail, log truy cập của S3 hay DB, log của IdP, log mạng. Nếu không bật trước, rất khó trả lời 'đã lộ dữ liệu gì', và câu trả lời đó quyết định nghĩa vụ thông báo. Đây là lý do log bảo mật cần được thu thập và giữ trước khi có sự cố.",
      "Kẻ tấn công thường tạo chỗ đứng lâu dài: tạo IAM user hay access key mới, thêm SSH key, đặt cron job, sửa pipeline CI. Loại bỏ phải bao quát mọi thứ đó, không chỉ thu hồi credential ban đầu. Xoay vòng mọi bí mật mà kẻ tấn công có thể đã chạm tới.",
      "Giao tiếp: kênh riêng có hạn chế (có thể email hay chat nội bộ đã bị theo dõi), sớm có sự tham gia của bộ phận pháp lý, và tuân thủ thời hạn thông báo theo quy định (GDPR là 72 giờ cho cơ quan quản lý, Nghị định 13/2023 về bảo vệ dữ liệu cá nhân ở Việt Nam cũng có thời hạn thông báo). Postmortem tập trung vào lỗ hổng hệ thống và khả năng phát hiện sớm hơn.",
    ],
    followUps: [
      {
        question: "Vì sao không nên tắt máy chủ bị xâm nhập ngay lập tức?",
        answer: "Tắt máy làm mất dữ liệu trong bộ nhớ (tiến trình độc, kết nối mạng, khóa giải mã) vốn là bằng chứng quan trọng. Thường cô lập mạng của máy (đổi security group), chụp bộ nhớ và đĩa, rồi mới tắt hay hủy, tùy theo mức độ khẩn cấp.",
      },
      {
        question: "Làm sao xác định khoảng thời gian kẻ tấn công đã có mặt trong hệ thống?",
        answer: "Lần ngược từ hoạt động đáng ngờ đầu tiên được phát hiện: lần đầu credential bị dùng từ IP lạ, thời điểm tạo tài nguyên lạ, bất thường trong log xác thực. Thường phát hiện kẻ tấn công đã ở đó lâu hơn nhiều so với lúc phát hiện, nên thời hạn lưu log quyết định bạn nhìn ngược được bao xa.",
      },
      {
        question: "Chuẩn bị gì trước để ứng phó sự cố bảo mật hiệu quả?",
        answer: "Bật và tập trung log bảo mật với thời hạn lưu đủ dài, có runbook cho các kịch bản phổ biến (lộ key, tài khoản bị chiếm, ransomware), danh bạ liên hệ (pháp lý, nhà cung cấp cloud, đối tác điều tra), quyền truy cập khẩn cấp đã thử nghiệm, và diễn tập định kỳ (tabletop exercise).",
      },
    ],
  },
]);
