// SQL & Database — thứ tự trong mảng là thứ tự học: nền tảng → index → tuning → transaction → schema → vận hành.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Truy vấn nền tảng ----------
  {
    id: "sql-middle-18",
    level: "middle",
    section: "Truy vấn nền tảng",
    topics: ["join"],
    question: "INNER JOIN và LEFT JOIN khác nhau thế nào, vì sao điều kiện ở WHERE có thể biến LEFT JOIN thành INNER JOIN? Engine thực thi JOIN bằng những thuật toán nào và khi nào JOIN thực sự chậm?",
    answer: "INNER JOIN chỉ giữ các cặp hàng khớp điều kiện. LEFT JOIN giữ mọi hàng bên trái, phía phải không khớp thì điền NULL. Nếu WHERE lọc trên cột của bảng phải, các hàng NULL đó bị loại và kết quả giống hệt INNER JOIN.",
    explanation: [
      "JOIN chạy trước WHERE theo thứ tự logic. Với LEFT JOIN, những hàng bên trái không có đối tác sẽ có các cột bên phải bằng NULL. Sau đó WHERE o.status = 'paid' đánh giá NULL = 'paid' ra UNKNOWN, nên hàng bị loại. Thế là mất đúng những hàng mà bạn dùng LEFT JOIN để giữ lại.",
      "Muốn lọc bảng bên phải mà vẫn giữ hàng bên trái thì đặt điều kiện trong mệnh đề ON. Khi đó điều kiện chỉ quyết định hàng nào bên phải được ghép, còn bảng trái vẫn đủ.",
      "Đây là lỗi rất hay gặp trong báo cáo, kiểu 'liệt kê mọi khách hàng kèm số đơn đã thanh toán': khách chưa có đơn nào biến mất khỏi kết quả mà không có lỗi gì báo ra.",
      "Về thực thi, engine có ba thuật toán join chính. Nested loop hợp khi một bên nhỏ và bên kia có index trên khóa join. Hash join hợp khi hai bên lớn và join bằng phép so sánh bằng. Merge join hợp khi cả hai đã được sắp theo khóa. Planner chọn dựa trên ước lượng số hàng, nên ước lượng sai thường là nguyên nhân JOIN chậm, chứ không phải bản thân JOIN.",
    ],
    example: String.raw`-- Sai: khách chưa có đơn 'paid' bị loại
SELECT c.id, count(o.id)
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
GROUP BY c.id;

-- Đúng: điều kiện của bảng phải nằm trong ON
SELECT c.id, count(o.id)
FROM customers c LEFT JOIN orders o
  ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id;`,
    followUps: [
      {
        question: "JOIN có luôn chậm không? Có nên tách JOIN thành nhiều query ở application để 'tối ưu'?",
        answer: "Không. JOIN trên khóa có index với lượng hàng hợp lý rất rẻ. JOIN chậm thường do thiếu index phía bị tra, ép kiểu ngầm giữa hai cột khác kiểu, hay join nhiều quan hệ 1-n làm số hàng nhân lên. Tách ra nhiều query ở application thường tệ hơn: thêm round-trip, mất snapshot nhất quán, và phải tự join trong bộ nhớ.",
      },
      {
        question: "Join orders × order_items × payments làm tổng tiền bị nhân đôi. Vì sao và sửa thế nào?",
        answer: "Mỗi đơn có nhiều items và nhiều payments, nên join cả hai tạo tích Đề-các và SUM(payments.amount) bị cộng lặp theo số items. Sửa bằng cách tổng hợp từng quan hệ riêng trong subquery hay CTE (GROUP BY order_id) rồi mới join kết quả đã tổng hợp.",
      },
      {
        question: "RIGHT JOIN và FULL OUTER JOIN dùng khi nào?",
        answer: "RIGHT JOIN tương đương LEFT JOIN với hai bảng đổi chỗ, nên thường viết lại thành LEFT cho dễ đọc. FULL OUTER JOIN giữ mọi hàng của cả hai bên, hữu ích khi đối soát hai nguồn dữ liệu (tìm bản ghi có ở A mà không có ở B và ngược lại).",
      },
    ],
  },
  {
    id: "sql-middle-12",
    level: "middle",
    section: "Truy vấn nền tảng",
    topics: ["null", "three-valued-logic"],
    question: "Vì sao WHERE col != 'x' không trả về các hàng có col là NULL?",
    answer: "SQL dùng logic ba giá trị: NULL != 'x' cho ra UNKNOWN chứ không phải TRUE, mà WHERE chỉ giữ hàng có điều kiện TRUE.",
    explanation: [
      "NULL nghĩa là 'không biết giá trị'. So sánh bất kỳ giá trị nào với NULL bằng =, !=, <, > đều ra UNKNOWN. WHERE và ON chỉ giữ hàng có điều kiện TRUE, nên cả hàng FALSE lẫn UNKNOWN đều bị loại.",
      "Muốn lấy cả NULL thì viết rõ: col != 'x' OR col IS NULL. Trong PostgreSQL có thể dùng col IS DISTINCT FROM 'x', là phép so sánh coi NULL như một giá trị bình thường.",
      "Bẫy cùng họ: NOT IN với subquery có chứa NULL luôn trả về rỗng, vì x NOT IN (1, NULL) tương đương x != 1 AND x != NULL, và vế sau là UNKNOWN. Vì vậy nên dùng NOT EXISTS thay cho NOT IN khi cột có thể NULL.",
    ],
    example: String.raw`SELECT * FROM users WHERE country != 'VN';                 -- bỏ sót country IS NULL
SELECT * FROM users WHERE country IS DISTINCT FROM 'VN';  -- lấy cả NULL (PostgreSQL)`,
    followUps: [
      {
        question: "Vì sao NOT IN (SELECT ...) có thể trả về rỗng một cách bất ngờ?",
        answer: "x NOT IN (1, NULL) tương đương x <> 1 AND x <> NULL. Vế sau luôn là UNKNOWN, nên cả biểu thức không bao giờ TRUE. Chỉ cần subquery có một giá trị NULL là kết quả rỗng. Dùng NOT EXISTS, hoặc lọc NULL trong subquery.",
      },
      {
        question: "NULL ảnh hưởng thế nào tới UNIQUE constraint và index?",
        answer: "Trong PostgreSQL và hầu hết DB, nhiều hàng NULL không vi phạm UNIQUE vì NULL không bằng NULL. PostgreSQL 15 trở lên có UNIQUE NULLS NOT DISTINCT để coi các NULL là trùng. B-tree vẫn index giá trị NULL, nên điều kiện IS NULL dùng được index.",
      },
      {
        question: "COALESCE và NULLIF dùng vào việc gì?",
        answer: "COALESCE(a, b, c) trả về giá trị khác NULL đầu tiên, dùng để đặt giá trị mặc định khi hiển thị hay tính toán. NULLIF(a, b) trả NULL khi a = b, hay dùng để tránh chia cho 0: total / NULLIF(count, 0). Lưu ý bọc cột trong COALESCE ở WHERE làm mất khả năng dùng index.",
      },
    ],
  },
  {
    id: "sql-middle-23",
    level: "middle",
    section: "Truy vấn nền tảng",
    topics: ["where", "having", "query-order"],
    question: "Thứ tự xử lý logic của một câu SELECT là gì? Từ đó giải thích: WHERE khác HAVING, vì sao WHERE không dùng được alias hay hàm tổng hợp, COUNT(*) khác COUNT(col), và UNION khác UNION ALL.",
    answer: "WHERE lọc từng hàng trước khi gom nhóm. HAVING lọc nhóm sau GROUP BY nên dùng được hàm tổng hợp. Thứ tự logic: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.",
    explanation: [
      "Nắm thứ tự logic này sẽ giải thích được nhiều lỗi: WHERE không dùng được alias khai báo trong SELECT (SELECT chạy sau WHERE), WHERE không chứa được count(*) (chưa gom nhóm), còn ORDER BY thì dùng được alias.",
      "Điều kiện không phụ thuộc hàm tổng hợp nên đặt ở WHERE thay vì HAVING. Như vậy hàng bị loại sớm, giảm lượng dữ liệu phải gom nhóm, và engine có thể dùng index cho điều kiện đó.",
      "Đây là thứ tự logic, không phải thứ tự thực thi vật lý. Optimizer có thể đẩy predicate xuống sớm hơn hoặc đổi thứ tự join, miễn kết quả không đổi.",
      "Hàm tổng hợp xử lý NULL theo cách riêng: COUNT(*) đếm mọi hàng, COUNT(col) bỏ qua hàng có col NULL, COUNT(DISTINCT col) đếm giá trị khác nhau khác NULL. SUM, AVG, MIN, MAX cũng bỏ qua NULL, nên AVG(col) chia cho số hàng có giá trị chứ không phải tổng số hàng. Với LEFT JOIN, đếm số bản ghi liên quan phải dùng COUNT(bảng_phải.id), vì COUNT(*) sẽ đếm cả hàng NULL do join sinh ra.",
    ],
    example: String.raw`SELECT customer_id, sum(amount) AS total
FROM orders
WHERE created_at >= '2026-01-01'   -- lọc hàng
GROUP BY customer_id
HAVING sum(amount) > 1000          -- lọc nhóm
ORDER BY total DESC;               -- ORDER BY dùng được alias`,
    followUps: [
      {
        question: "COUNT(*), COUNT(col) và COUNT(DISTINCT col) khác nhau thế nào?",
        answer: "COUNT(*) đếm mọi hàng. COUNT(col) chỉ đếm hàng có col khác NULL. COUNT(DISTINCT col) đếm số giá trị khác nhau và khác NULL, thường tốn bộ nhớ vì phải sort hay hash. Trên bảng rất lớn mà chấp nhận sai số thì dùng thuật toán xấp xỉ như HyperLogLog.",
      },
      {
        question: "UNION và UNION ALL khác nhau thế nào, nên mặc định dùng cái nào?",
        answer: "UNION khử trùng nên phải sort hay hash toàn bộ kết quả, tốn CPU và bộ nhớ, có thể spill ra đĩa. UNION ALL chỉ nối kết quả. Mặc định dùng UNION ALL, trừ khi logic cần mỗi phần tử xuất hiện đúng một lần. Nếu hai nhánh vốn loại trừ nhau thì UNION chỉ tốn chi phí mà không đổi kết quả.",
      },
      {
        question: "Vì sao ORDER BY dùng được alias khai báo trong SELECT nhưng WHERE thì không?",
        answer: "Theo thứ tự logic, ORDER BY chạy sau SELECT nên thấy alias, còn WHERE chạy trước SELECT nên alias chưa tồn tại. Muốn lọc theo biểu thức đã đặt tên thì lặp lại biểu thức, hoặc bọc trong subquery hay CTE rồi lọc ở ngoài.",
      },
      {
        question: "Optimizer có thực sự chạy theo đúng thứ tự logic đó không?",
        answer: "Không. Đó là thứ tự logic để định nghĩa kết quả. Optimizer được đẩy điều kiện xuống sớm (predicate pushdown), đổi thứ tự join, dùng index để tránh sort, miễn kết quả không đổi. Vì vậy cần EXPLAIN để biết thứ tự vật lý thực tế.",
      },
    ],
  },
  {
    id: "sql-middle-13",
    level: "middle",
    section: "Truy vấn nền tảng",
    topics: ["window-function", "aggregation"],
    question: "Khi nào dùng window function thay vì GROUP BY?",
    answer: "Dùng window function khi cần giá trị tổng hợp hoặc xếp hạng mà vẫn giữ nguyên từng hàng chi tiết, ví dụ running total, rank trong nhóm, hay so sánh với hàng trước hoặc sau.",
    explanation: [
      "GROUP BY gộp nhiều hàng thành một hàng cho mỗi nhóm, nên mất cột chi tiết. Window function như SUM(...) OVER (PARTITION BY ...) tính trên một 'cửa sổ' các hàng liên quan nhưng vẫn trả về mọi hàng.",
      "Các trường hợp điển hình: ROW_NUMBER/RANK để lấy top-N mỗi nhóm, LAG/LEAD để tính chênh lệch so với kỳ trước, SUM OVER (ORDER BY ...) để tính lũy kế, AVG OVER (... ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) để tính trung bình trượt.",
      "Window function chạy sau WHERE/GROUP BY/HAVING, nên không lọc trực tiếp được trong WHERE. Phải bọc trong subquery hoặc CTE rồi lọc bên ngoài. Index trên (PARTITION BY, ORDER BY) giúp tránh một bước sort lớn.",
    ],
    example: String.raw`SELECT order_id, customer_id, amount,
       sum(amount) OVER (PARTITION BY customer_id ORDER BY created_at) AS running_total,
       amount - lag(amount) OVER (PARTITION BY customer_id ORDER BY created_at) AS diff_prev
FROM orders;`,
    followUps: [
      {
        question: "ROW_NUMBER, RANK và DENSE_RANK khác nhau thế nào?",
        answer: "Với các giá trị bằng nhau: ROW_NUMBER vẫn đánh số liên tiếp khác nhau (thứ tự giữa các hàng hòa là tùy ý), RANK cho cùng hạng rồi nhảy cóc (1, 1, 3), DENSE_RANK cho cùng hạng không nhảy cóc (1, 1, 2). Chọn theo yêu cầu hiển thị xếp hạng.",
      },
      {
        question: "Khung cửa sổ ROWS và RANGE khác nhau ra sao?",
        answer: "ROWS tính theo số hàng vật lý (6 hàng trước). RANGE tính theo giá trị của cột ORDER BY, nên các hàng có cùng giá trị được gom chung. Mặc định khi có ORDER BY là RANGE UNBOUNDED PRECEDING tới CURRENT ROW, nên running total có thể nhảy cóc ở các hàng trùng giá trị.",
      },
      {
        question: "Lọc theo kết quả window function thế nào?",
        answer: "Window function chạy sau WHERE, nên không đặt trực tiếp trong WHERE được. Bọc trong subquery hay CTE rồi lọc ở ngoài. Một số DB (Snowflake, BigQuery, DuckDB) có mệnh đề QUALIFY làm việc này gọn hơn.",
      },
    ],
  },
  {
    id: "sql-middle-27",
    level: "middle",
    section: "Truy vấn nền tảng",
    topics: ["window-function", "top-n", "lateral"],
    question: "Làm sao lấy N bản ghi mới nhất cho mỗi nhóm (top-N per group)?",
    answer: "Có hai cách phổ biến: ROW_NUMBER() OVER (PARTITION BY nhóm ORDER BY thời gian DESC) rồi lọc rn <= N, hoặc LATERAL JOIN với LIMIT N cho từng nhóm và có index phù hợp.",
    explanation: [
      "Cách ROW_NUMBER viết đơn giản, chạy trên mọi DB hiện đại, nhưng thường phải đánh số toàn bộ các hàng thỏa điều kiện rồi mới lọc. Khi mỗi nhóm có hàng triệu bản ghi mà chỉ cần vài bản thì rất lãng phí.",
      "Cách LATERAL (CROSS APPLY trong SQL Server) chạy một subquery có LIMIT cho từng nhóm. Nếu có index (group_id, created_at DESC) thì mỗi nhóm chỉ đọc đúng N hàng đầu của index. Cách này rất nhanh khi số nhóm ít hoặc vừa, còn mỗi nhóm có nhiều dữ liệu.",
      "Chú ý xử lý hòa: ROW_NUMBER chọn ngẫu nhiên giữa các hàng cùng giá trị sắp xếp. Cần thêm cột phá hòa như id vào ORDER BY để kết quả ổn định giữa các lần chạy.",
    ],
    example: String.raw`SELECT c.id, o.*
FROM customers c
CROSS JOIN LATERAL (
  SELECT * FROM orders
  WHERE customer_id = c.id
  ORDER BY created_at DESC, id DESC
  LIMIT 3
) o;
-- cần index: orders (customer_id, created_at DESC, id DESC)`,
    followUps: [
      {
        question: "Vì sao cách LATERAL có thể nhanh hơn ROW_NUMBER rất nhiều?",
        answer: "ROW_NUMBER thường phải đọc và đánh số mọi hàng thỏa điều kiện rồi mới lọc rn <= N. LATERAL với LIMIT N chạy một index scan ngắn cho từng nhóm và dừng sau N hàng. Khi mỗi nhóm có hàng triệu hàng mà chỉ cần 3, khác biệt có thể là hàng trăm lần.",
      },
      {
        question: "Lấy đúng 1 bản ghi mới nhất mỗi nhóm trong PostgreSQL có cách nào gọn?",
        answer: "SELECT DISTINCT ON (customer_id) * FROM orders ORDER BY customer_id, created_at DESC. Cú pháp ngắn và hiệu quả khi có index phù hợp, nhưng chỉ có trong PostgreSQL.",
      },
      {
        question: "Nếu số nhóm rất lớn (hàng triệu khách hàng) thì nên chọn cách nào?",
        answer: "LATERAL chạy một truy vấn con cho mỗi nhóm nên tổng chi phí tăng theo số nhóm. Khi phần lớn nhóm có ít hàng, ROW_NUMBER kèm một lần quét có thể rẻ hơn. Đo cả hai bằng EXPLAIN ANALYZE với dữ liệu thật.",
      },
    ],
  },
  {
    id: "sql-middle-25",
    level: "middle",
    section: "Truy vấn nền tảng",
    topics: ["cte", "subquery"],
    question: "CTE (WITH ...) khác subquery thế nào? CTE có làm query chậm hơn không?",
    answer: "Về ngữ nghĩa, CTE là subquery có tên, giúp đọc và tái sử dụng dễ hơn. Hiệu năng tùy DB: PostgreSQL từ bản 12 inline CTE như subquery, trừ khi khai báo MATERIALIZED hoặc CTE được tham chiếu nhiều lần.",
    explanation: [
      "Trước PostgreSQL 12, CTE luôn bị materialize, đóng vai một 'hàng rào tối ưu': điều kiện bên ngoài không được đẩy vào trong. Một CTE quét cả bảng rồi mới lọc có thể chậm hơn subquery tương đương rất nhiều. Đây là nguồn gốc lời khuyên cũ 'CTE chậm'.",
      "Hiện nay, có thể ép hành vi bằng WITH x AS MATERIALIZED (...) khi muốn tính một lần rồi tái sử dụng, hoặc NOT MATERIALIZED khi muốn optimizer inline. MySQL 8 và SQL Server cũng tự quyết định, nên đọc execution plan mới biết chắc.",
      "CTE đệ quy (WITH RECURSIVE) là tính năng subquery không làm được: duyệt cây danh mục, đồ thị quan hệ, sinh chuỗi ngày. Luôn đặt điều kiện dừng và giới hạn độ sâu để tránh vòng lặp vô hạn khi dữ liệu có chu trình.",
    ],
    followUps: [
      {
        question: "Viết CTE đệ quy cho cây danh mục cần chú ý gì?",
        answer: "Phần neo lấy nút gốc, phần đệ quy join với chính CTE. Phải có điều kiện dừng, giới hạn độ sâu, và phát hiện chu trình (PostgreSQL 14 trở lên có mệnh đề CYCLE) để không lặp vô hạn khi dữ liệu có vòng.",
      },
      {
        question: "Khi nào nên ép CTE thành MATERIALIZED?",
        answer: "Khi CTE tốn kém và được tham chiếu nhiều lần, hoặc khi muốn chặn optimizer đẩy điều kiện vào trong vì đã biết nó chọn plan tệ. Ngược lại NOT MATERIALIZED khi muốn optimizer inline để dùng index với điều kiện bên ngoài.",
      },
      {
        question: "CTE có ghi dữ liệu (data-modifying CTE) là gì?",
        answer: "PostgreSQL cho phép WITH moved AS (DELETE ... RETURNING *) INSERT INTO archive SELECT * FROM moved, tức xóa và chuyển dữ liệu trong một câu lệnh, một snapshot. Hữu ích cho archive hay chuyển hàng giữa các bảng một cách nguyên tử.",
      },
    ],
  },
  {
    id: "sql-middle-26",
    level: "middle",
    section: "Truy vấn nền tảng",
    topics: ["exists", "in", "semi-join"],
    question: "EXISTS, IN và JOIN khác nhau thế nào khi kiểm tra 'có bản ghi liên quan hay không'?",
    answer: "EXISTS và IN là semi-join: mỗi hàng bên trái xuất hiện tối đa một lần. JOIN có thể nhân bản hàng khi bên phải có nhiều bản ghi khớp. Với phủ định, dùng NOT EXISTS vì NOT IN sai khi có NULL.",
    explanation: [
      "Câu hỏi 'khách nào có ít nhất một đơn' mà viết bằng JOIN thì mỗi khách lặp lại theo số đơn, và người viết thường vá bằng DISTINCT, vừa tốn chi phí vừa che lỗi tư duy. EXISTS diễn đạt đúng ý và cho phép engine dừng ngay ở bản ghi khớp đầu tiên.",
      "Optimizer hiện đại thường biến IN (subquery) và EXISTS thành cùng một plan semi-join, nên khác biệt hiệu năng giữa hai cách không còn lớn như lời đồn. Khác biệt thật sự nằm ở ngữ nghĩa NULL của NOT IN.",
      "NOT IN (SELECT col ...) trả về rỗng nếu col có bất kỳ giá trị NULL nào. NOT EXISTS không gặp vấn đề này và thường được tối ưu thành anti-join.",
    ],
    example: String.raw`-- Khách chưa từng đặt hàng
SELECT c.* FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`,
    followUps: [
      {
        question: "Optimizer có tự biến IN thành semi-join không?",
        answer: "Các engine hiện đại thường biến IN (subquery) và EXISTS thành cùng một plan semi-join, nên khác biệt hiệu năng không còn lớn. Khác biệt thật nằm ở ngữ nghĩa NULL của NOT IN và ở khả năng dừng sớm.",
      },
      {
        question: "IN với danh sách hàng nghìn giá trị từ application có vấn đề gì?",
        answer: "Câu lệnh dài, mỗi số lượng phần tử khác nhau tạo một câu lệnh khác nhau nên khó tận dụng plan cache, và một số DB có giới hạn số tham số. Có thể truyền mảng (= ANY($1) trong PostgreSQL), dùng bảng tạm, hay chia lô.",
      },
      {
        question: "Anti-join là gì?",
        answer: "Là phép lấy các hàng bên trái không có hàng khớp bên phải, như NOT EXISTS hay LEFT JOIN ... WHERE right.id IS NULL. Optimizer có thể dùng hash anti-join hay merge anti-join để thực hiện hiệu quả.",
      },
    ],
  },

  // ---------- 2. Index ----------
  {
    id: "sql-middle-28",
    level: "middle",
    section: "Index",
    topics: ["index", "btree"],
    question: "B-tree index hoạt động thế nào và vì sao nó giúp truy vấn nhanh hơn?",
    answer: "B-tree lưu các khóa đã sắp xếp trong một cây cân bằng có độ sâu thấp. Tìm một khóa hoặc một khoảng chỉ cần đi qua vài trang (O(log n)) thay vì quét cả bảng. Mỗi lá trỏ tới vị trí hàng trong bảng.",
    explanation: [
      "Mỗi node của cây là một trang (thường 8–16KB) chứa hàng trăm khóa, nên cây chỉ sâu 3–4 tầng kể cả với hàng trăm triệu hàng. Các tầng trên gần như luôn nằm trong cache, nên tra một khóa thường chỉ tốn 1–2 lần đọc đĩa.",
      "Vì khóa được sắp xếp, B-tree phục vụ được phép bằng, phép so sánh khoảng (<, >, BETWEEN), ORDER BY theo cùng thứ tự, và LIKE 'abc%' (tiền tố). Nó không giúp được LIKE '%abc' hay điều kiện bọc trong hàm.",
      "Sau khi tìm được khóa, engine thường phải đọc thêm trang của bảng để lấy các cột còn lại. Đây là random I/O, nên khi điều kiện khớp quá nhiều hàng thì index scan có thể chậm hơn quét tuần tự.",
    ],
    followUps: [
      {
        question: "Index trên cột có ít giá trị phân biệt (boolean, status) có ích không?",
        answer: "Thường không, nếu dùng đơn lẻ: giá trị cần tìm chiếm phần lớn bảng thì quét tuần tự rẻ hơn. Có ích khi giá trị cần tìm hiếm (dùng partial index WHERE status = 'failed'), hoặc khi cột đó đứng đầu một composite index cùng cột chọn lọc khác.",
      },
      {
        question: "Vì sao B-tree hỗ trợ LIKE 'abc%' mà không hỗ trợ LIKE '%abc'?",
        answer: "Khóa được sắp theo thứ tự từ trái sang, nên tiền tố cố định cho phép tìm một khoảng liên tục. Hậu tố không có thứ tự nào để tận dụng. Với PostgreSQL, nếu collation không phải C thì cần operator class text_pattern_ops, và tìm kiếm chuỗi con tùy ý thì dùng trigram index (pg_trgm).",
      },
      {
        question: "Index-only scan và heap fetch khác nhau thế nào?",
        answer: "Index thường chỉ cho vị trí hàng, engine phải đọc trang của bảng (heap fetch) để lấy cột còn lại, đây là random I/O. Nếu index chứa đủ mọi cột query cần thì có index-only scan, bỏ qua bước này.",
      },
    ],
  },
  {
    id: "sql-middle-01",
    level: "middle",
    section: "Index",
    topics: ["index", "composite-index"],
    question: "Composite index (a, b) hỗ trợ những truy vấn nào? Thứ tự cột quyết định ra sao?",
    answer: "Index (a, b) được sắp theo a, rồi trong cùng a sắp theo b. Nó hỗ trợ điều kiện trên a, trên a = ? AND b ..., và ORDER BY a, b. Thường nó không hỗ trợ hiệu quả điều kiện chỉ trên b (quy tắc leftmost prefix).",
    explanation: [
      "Hình dung danh bạ sắp theo họ rồi đến tên: tìm theo họ rất nhanh, tìm theo họ và tên càng nhanh, nhưng tìm 'mọi người tên An' thì phải đọc cả cuốn. Tương tự, WHERE b = ? không tận dụng được thứ tự của index (a, b).",
      "Quy tắc chọn thứ tự: cột so sánh bằng đặt trước, cột so sánh khoảng hoặc sắp xếp đặt sau. Với WHERE status = 'paid' AND created_at > ?, index (status, created_at) tốt hơn (created_at, status), vì sau phép khoảng thì cột tiếp theo không còn được dùng để thu hẹp.",
      "Một số engine có skip scan (Oracle, MySQL 8, PostgreSQL 18) dùng được (a, b) cho điều kiện chỉ trên b khi a có ít giá trị phân biệt, nhưng đừng thiết kế dựa vào đó. Luôn kiểm tra bằng EXPLAIN.",
    ],
    example: String.raw`CREATE INDEX idx_orders_status_created ON orders (status, created_at);

-- Dùng tốt
SELECT * FROM orders WHERE status = 'paid' AND created_at > now() - interval '7 days';
-- Không dùng được thứ tự index
SELECT * FROM orders WHERE created_at > now() - interval '7 days';`,
    followUps: [
      {
        question: "Đã có index (a, b), có cần thêm index (a) không?",
        answer: "Gần như không, vì (a, b) phục vụ được mọi truy vấn chỉ lọc theo a. Index (a) riêng chỉ tốn chi phí ghi và bộ nhớ. Ngoại lệ hiếm là khi cột b rất lớn làm index (a, b) to đáng kể.",
      },
      {
        question: "Index (a, b) có hỗ trợ ORDER BY b khi lọc WHERE a = ? không?",
        answer: "Có. Trong cùng một giá trị a, các hàng đã sắp theo b, nên engine đọc theo thứ tự index mà không cần sort, kể cả ORDER BY b DESC (đọc ngược). Đây là lý do index (customer_id, created_at) rất hiệu quả cho 'đơn mới nhất của khách hàng'.",
      },
      {
        question: "Index (a, b) có dùng được cho WHERE a > ? AND b = ? không?",
        answer: "Chỉ phần a được dùng để thu hẹp khoảng. Sau phép so sánh khoảng trên a, các giá trị b không còn liên tục, nên b chỉ được dùng để lọc trong lúc quét. Đổi thành index (b, a) thì b = ? thu hẹp trước rồi mới tới khoảng a, hiệu quả hơn.",
      },
    ],
  },
  {
    id: "sql-middle-03",
    level: "middle",
    section: "Index",
    topics: ["index", "sargability"],
    question: "SARGable là gì và vì sao quan trọng?",
    answer: "Một predicate là SARGable (Search ARGument-able) khi engine dùng được index để nhảy thẳng tới khoảng khóa cần tìm. Bọc cột trong hàm, ép kiểu, hay phép tính trên cột thường làm mất tính chất này.",
    explanation: [
      "Index lưu giá trị gốc của cột. WHERE DATE(created_at) = '2026-11-14' bắt engine tính DATE() cho mọi hàng rồi mới so sánh, nên phải quét toàn bộ. Viết lại thành khoảng created_at >= '2026-11-14' AND created_at < '2026-11-15' thì dùng index được.",
      "Các mẫu hay làm mất SARGability: LOWER(email) = ?, col + 1 = ?, LIKE '%abc', so sánh cột varchar với tham số số (ép kiểu ngầm), COALESCE(col, 0) = 0.",
      "Khi biểu thức là bắt buộc, có thể tạo expression index như CREATE INDEX ON users (lower(email)). Nhưng query phải viết đúng y biểu thức đó thì index mới được dùng.",
    ],
    example: String.raw`-- Không SARGable
SELECT * FROM orders WHERE DATE(created_at) = '2026-11-14';
-- SARGable
SELECT * FROM orders
WHERE created_at >= '2026-11-14' AND created_at < '2026-11-15';`,
    followUps: [
      {
        question: "Ép kiểu ngầm làm mất SARGability thế nào?",
        answer: "So sánh cột varchar phone với tham số kiểu số khiến DB phải ép kiểu từng giá trị của cột thành số, nên không dùng được index. Đặc biệt hay gặp với MySQL. Luôn truyền tham số đúng kiểu của cột.",
      },
      {
        question: "Expression index khác gì với generated column có index?",
        answer: "Expression index đánh index trên biểu thức (lower(email)), query phải viết đúng biểu thức đó. Generated column lưu sẵn giá trị tính được thành một cột thật rồi đánh index bình thường, dễ dùng hơn cho ORM và dễ đọc hơn, đổi lại tốn thêm dung lượng.",
      },
      {
        question: "OR giữa hai cột khác nhau có dùng index được không?",
        answer: "WHERE a = 1 OR b = 2 khó dùng một index đơn. PostgreSQL có thể dùng bitmap OR của hai index riêng. Nếu không thì viết lại thành UNION ALL của hai truy vấn, mỗi truy vấn dùng index riêng, và cẩn thận với hàng thỏa cả hai điều kiện.",
      },
    ],
  },
  {
    id: "sql-middle-29",
    level: "middle",
    section: "Index",
    topics: ["index", "covering-index"],
    question: "Covering index và index-only scan là gì? Vì sao điều này khiến SELECT * trong hot path là một thói quen tệ?",
    answer: "Covering index chứa đủ mọi cột mà query cần, cả ở WHERE lẫn SELECT. Khi đó engine trả kết quả từ index mà không phải đọc bảng (index-only scan), tiết kiệm nhiều random I/O.",
    explanation: [
      "Index thông thường chỉ giúp tìm vị trí hàng. Sau đó engine phải đọc trang của bảng để lấy cột còn lại (bước heap fetch hoặc key lookup). Với hàng nghìn hàng khớp, bước này chiếm phần lớn thời gian.",
      "Có thể thêm cột chỉ để trả về bằng INCLUDE (PostgreSQL, SQL Server). Cột trong INCLUDE không tham gia sắp xếp nên index gọn hơn so với đưa hết vào khóa.",
      "Trong PostgreSQL, index-only scan còn phụ thuộc visibility map. Bảng cập nhật nhiều mà VACUUM chưa chạy kịp thì engine vẫn phải vào bảng để kiểm tra hàng có visible không. Đừng thêm quá nhiều cột vào index, vì index to hơn thì ghi chậm hơn và chiếm bộ nhớ đệm.",
      "SELECT * phá covering index: chỉ cần thêm một cột không có trong index là engine phải quay về bảng. Nó còn kéo theo các cột lớn như TEXT, JSONB (lưu riêng qua TOAST, phải đọc và giải nén), tăng băng thông và bộ nhớ, và làm payload thay đổi ngầm khi ai đó thêm cột mới, có thể làm lộ dữ liệu nhạy cảm qua API.",
    ],
    example: String.raw`CREATE INDEX idx_orders_customer ON orders (customer_id, created_at) INCLUDE (amount);
-- index-only scan:
SELECT created_at, amount FROM orders WHERE customer_id = 42 ORDER BY created_at DESC;`,
    followUps: [
      {
        question: "SELECT * chấp nhận được trong trường hợp nào?",
        answer: "Truy vấn ad-hoc khi khám phá dữ liệu, script migration một lần, và bên trong EXISTS (SELECT * ...) vì ở đó danh sách cột không có ý nghĩa. Trong code ứng dụng nên liệt kê cột tường minh.",
      },
      {
        question: "INCLUDE khác với đưa cột vào khóa index thế nào?",
        answer: "Cột trong khóa tham gia sắp xếp và dùng được cho điều kiện lọc hay ORDER BY. Cột trong INCLUDE chỉ được lưu ở lá để trả về, không ảnh hưởng thứ tự, nên index gọn hơn và không thể dùng cho điều kiện tìm kiếm.",
      },
      {
        question: "Vì sao trong PostgreSQL, plan báo Index Only Scan nhưng vẫn có 'Heap Fetches' lớn?",
        answer: "Visibility map chưa đánh dấu các trang là all-visible (VACUUM chưa chạy kịp sau nhiều cập nhật), nên engine vẫn phải đọc bảng để kiểm tra hàng có visible với transaction hiện tại không. VACUUM thường xuyên hơn trên bảng đó giúp cải thiện.",
      },
    ],
  },
  {
    id: "sql-middle-10",
    level: "middle",
    section: "Index",
    topics: ["index", "write-amplification"],
    question: "Vì sao thêm index có thể làm hệ thống ghi chậm hơn?",
    answer: "Mỗi lần INSERT, UPDATE cột có index, hay DELETE đều phải cập nhật thêm mọi index liên quan. Điều này tăng I/O, WAL/redo log, lock, và chiếm thêm bộ nhớ đệm.",
    explanation: [
      "Một bảng có 8 index thì mỗi INSERT thành 9 thao tác ghi cấu trúc. Index trên khóa ngẫu nhiên như UUID v4 còn gây page split ở nhiều vị trí trong cây, làm index phình to và cache kém hiệu quả.",
      "Trong PostgreSQL, UPDATE một cột có index sẽ ngăn tối ưu HOT update, nên mọi index đều phải thêm bản ghi mới. Index dư thừa vì thế làm tăng bloat và áp lực lên VACUUM.",
      "Nên định kỳ rà các index không được dùng (pg_stat_user_indexes.idx_scan = 0) và index trùng tiền tố, ví dụ đã có (a, b) thì index (a) gần như thừa. Trước khi thêm index cho một query hiếm, cân nhắc chi phí ghi trên toàn hệ thống.",
    ],
    followUps: [
      {
        question: "HOT update trong PostgreSQL là gì và liên quan gì tới index?",
        answer: "Heap-Only Tuple: nếu UPDATE không sửa cột nào có index và trang còn chỗ, phiên bản mới nằm cùng trang và các index không phải cập nhật. Thêm index lên một cột hay bị UPDATE (như updated_at) làm mất tối ưu này và tăng mạnh chi phí ghi. fillfactor thấp hơn để lại chỗ trống cho HOT.",
      },
      {
        question: "Tìm index không được dùng thế nào?",
        answer: "PostgreSQL: pg_stat_user_indexes với idx_scan = 0 trong một thời gian đủ dài, chú ý thống kê bị reset khi restart và index có thể chỉ dùng trên replica. MySQL: sys.schema_unused_indexes. Trước khi xóa, có thể đánh dấu index invisible (MySQL) để thử.",
      },
      {
        question: "Khi bulk load hàng triệu hàng, có nên giữ nguyên index không?",
        answer: "Với bảng mới hay nạp lại toàn bộ, thường nhanh hơn nếu xóa index, nạp dữ liệu (COPY), rồi tạo lại index một lần. Với bảng đang phục vụ production thì không làm vậy được, nên nạp theo lô và theo dõi ảnh hưởng.",
      },
    ],
  },
  {
    id: "sql-senior-07",
    level: "senior",
    section: "Index",
    topics: ["index", "partial-index"],
    question: "Khi nào partial index tốt hơn full index?",
    answer: "Khi query luôn nhắm vào một tập con nhỏ và ổn định của bảng, ví dụ job đang chờ, bản ghi chưa xóa mềm, hay đơn chưa thanh toán. Partial index chỉ chứa tập con đó nên nhỏ, nhanh, và giảm chi phí ghi.",
    explanation: [
      "Ví dụ bảng jobs có 50 triệu hàng nhưng chỉ vài nghìn hàng status = 'pending'. Index (created_at) WHERE status = 'pending' chỉ vài trăm KB, nằm trọn trong RAM. Một full index thì hàng GB, phần lớn không bao giờ được đọc.",
      "Partial index còn dùng để tạo ràng buộc unique có điều kiện, ví dụ email phải duy nhất trong số user chưa xóa: CREATE UNIQUE INDEX ... ON users (email) WHERE deleted_at IS NULL.",
      "Giới hạn: planner chỉ dùng partial index khi chứng minh được điều kiện của query bao hàm điều kiện của index. Với tham số bind (status = $1), PostgreSQL không biết trước giá trị nên có thể không dùng. Cần viết hằng số trong query hoặc kiểm tra plan thực tế.",
    ],
    example: String.raw`CREATE INDEX idx_jobs_pending ON jobs (run_at) WHERE status = 'pending';
SELECT * FROM jobs WHERE status = 'pending' AND run_at <= now() ORDER BY run_at LIMIT 100;`,
    followUps: [
      {
        question: "Dùng partial index tạo ràng buộc 'email duy nhất trong số user chưa xóa' thế nào?",
        answer: "CREATE UNIQUE INDEX users_email_active ON users (lower(email)) WHERE deleted_at IS NULL. Người dùng đã xóa mềm không chặn việc đăng ký lại bằng cùng email, nhưng hai user đang hoạt động không thể trùng.",
      },
      {
        question: "Vì sao prepared statement với tham số status = $1 có thể không dùng partial index WHERE status = 'pending'?",
        answer: "Với generic plan, planner không biết trước $1 có bằng 'pending' không, nên không chứng minh được điều kiện của query bao hàm điều kiện của index. Viết hằng số trực tiếp trong query, hoặc để planner dùng custom plan.",
      },
      {
        question: "Partial index có giúp bảng hàng đợi job lớn mãi không?",
        answer: "Có: index chỉ chứa job pending luôn nhỏ dù bảng có hàng trăm triệu job đã xong. Nhưng hàng đã xóa hay cập nhật vẫn để lại bloat trong index, nên cần VACUUM thường xuyên, và nên dọn hay chuyển job đã xong sang bảng lưu trữ.",
      },
    ],
  },
  {
    id: "sql-senior-24",
    level: "senior",
    section: "Index",
    topics: ["index", "online-ddl", "locking"],
    question: "Tạo index trên bảng lớn đang chạy production thế nào để không chặn ghi?",
    answer: "Dùng chế độ online: CREATE INDEX CONCURRENTLY (PostgreSQL), ALGORITHM=INPLACE, LOCK=NONE (MySQL), hoặc ONLINE = ON (SQL Server). Đặt lock_timeout, theo dõi tiến độ, và kiểm tra index hợp lệ sau khi tạo.",
    explanation: [
      "CREATE INDEX thường giữ lock chặn mọi lệnh ghi suốt thời gian build, có thể kéo dài hàng chục phút trên bảng lớn và gây downtime. Bản CONCURRENTLY quét bảng hai lần và chờ các transaction cũ kết thúc. Nó chậm hơn nhưng không chặn ghi.",
      "Rủi ro: CONCURRENTLY không chạy được trong transaction block. Nếu thất bại giữa chừng, ví dụ do trùng dữ liệu với unique index, nó để lại một index INVALID vẫn tốn chi phí ghi. Phải kiểm tra pg_index.indisvalid và DROP INDEX CONCURRENTLY rồi tạo lại.",
      "Nó cũng phải chờ mọi transaction đang mở. Một transaction treo lâu sẽ làm việc tạo index treo theo. Nên chạy vào giờ thấp điểm, theo dõi pg_stat_progress_create_index, và chú ý I/O tăng có thể làm chậm replica.",
    ],
    example: String.raw`SET lock_timeout = '5s';
CREATE INDEX CONCURRENTLY idx_orders_customer ON orders (customer_id);
-- kiểm tra
SELECT indexrelid::regclass, indisvalid FROM pg_index WHERE NOT indisvalid;`,
    followUps: [
      {
        question: "REINDEX CONCURRENTLY dùng khi nào?",
        answer: "Khi index bị bloat hay hỏng, cần dựng lại mà không chặn ghi (PostgreSQL 12 trở lên). Nó tạo index mới song song rồi hoán đổi. Cũng có các rủi ro như CREATE INDEX CONCURRENTLY: chờ transaction cũ, có thể để lại index invalid nếu thất bại.",
      },
      {
        question: "Trong MySQL, ALTER TABLE ADD INDEX có khóa bảng không?",
        answer: "InnoDB hỗ trợ online DDL cho việc thêm index thứ cấp (ALGORITHM=INPLACE, LOCK=NONE): cho phép đọc ghi đồng thời, nhưng vẫn cần khóa metadata ngắn ở đầu và cuối. Với bảng rất lớn hay replica nhạy cảm với lag, nhiều đội dùng gh-ost hay pt-online-schema-change.",
      },
      {
        question: "Tạo index trên primary làm replica bị ảnh hưởng thế nào?",
        answer: "Việc tạo index sinh nhiều WAL hay binlog, replica phải áp dụng lại và có thể lag. Với MySQL replication theo statement, replica phải chạy lại toàn bộ thao tác tạo index sau khi primary xong. Theo dõi lag và chạy vào giờ thấp điểm.",
      },
    ],
  },
  {
    id: "sql-senior-32",
    level: "senior",
    section: "Index",
    topics: ["gin", "gist", "brin", "hash-index", "full-text"],
    question: "Ngoài B-tree, PostgreSQL có những loại index nào (GIN, GiST, BRIN, Hash)? Chọn loại nào cho JSONB, mảng, tìm kiếm toàn văn, khoảng thời gian chồng lấn, dữ liệu địa lý, và bảng log khổng lồ theo thời gian?",
    answer: "GIN (inverted index) cho giá trị chứa nhiều phần tử: JSONB (@>, ?), mảng, tìm kiếm toàn văn (tsvector), trigram (pg_trgm). Tra cứu nhanh nhưng ghi chậm và index lớn. GiST cho dữ liệu có quan hệ không gian hay khoảng: range chồng lấn, PostGIS, exclusion constraint, tìm láng giềng gần nhất. BRIN lưu min và max cho mỗi khối trang, cực nhỏ, hợp với bảng rất lớn mà giá trị tương quan với vị trí vật lý (log hay event chèn theo thời gian). Hash chỉ cho phép so sánh bằng và hiếm khi tốt hơn B-tree.",
    explanation: [
      "GIN trên JSONB: mặc định jsonb_ops hỗ trợ nhiều toán tử nhưng index lớn. jsonb_path_ops nhỏ hơn và nhanh hơn nhưng chỉ hỗ trợ @> (containment). Nếu chỉ truy vấn một vài khóa cố định trong JSON, B-tree trên biểu thức ((data->>'status')) thường tốt hơn GIN trên cả cột.",
      "GIN cập nhật chậm vì mỗi hàng có nhiều phần tử. PostgreSQL dùng pending list (fastupdate) để gom thay đổi rồi gộp vào index sau, giúp ghi nhanh hơn nhưng có thể làm truy vấn chậm khi pending list lớn. Bảng ghi nhiều cần cân nhắc gin_pending_list_limit.",
      "BRIN: một bảng event 2TB với index B-tree theo created_at có thể tốn hàng chục GB. BRIN cùng mục đích chỉ vài MB, vì chỉ lưu khoảng giá trị cho mỗi 128 trang. Chỉ hiệu quả khi dữ liệu được chèn theo thứ tự thời gian, không bị cập nhật xáo trộn, và truy vấn lấy khoảng lớn.",
      "Tìm kiếm toàn văn trong PostgreSQL (tsvector kèm GIN, cùng hàm xếp hạng) đủ tốt cho nhiều ứng dụng vừa và nhỏ, tránh phải vận hành và đồng bộ một hệ thống search riêng. Hạn chế là xử lý ngôn ngữ (tiếng Việt cần cấu hình riêng hay dùng unaccent cùng trigram), xếp hạng và khả năng mở rộng so với Elasticsearch hay OpenSearch.",
    ],
    example: String.raw`-- JSONB containment
CREATE INDEX ON events USING gin (payload jsonb_path_ops);
SELECT * FROM events WHERE payload @> '{"type": "checkout"}';

-- Tìm kiếm gần đúng tên sản phẩm (cả giữa chuỗi)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX ON products USING gin (name gin_trgm_ops);
SELECT * FROM products WHERE name ILIKE '%tai nghe%';

-- Bảng log cực lớn theo thời gian
CREATE INDEX ON access_logs USING brin (created_at);`,
    followUps: [
      {
        question: "Khi nào tìm kiếm toàn văn trong DB không còn đủ và cần Elasticsearch?",
        answer: "Khi cần xếp hạng phức tạp (boost theo nhiều yếu tố, độ phổ biến), faceting và tổng hợp trên kết quả tìm kiếm, gợi ý và sửa lỗi chính tả, xử lý nhiều ngôn ngữ tốt, hay khối lượng tìm kiếm lớn đến mức làm nặng DB chính. Đổi lại phải đồng bộ dữ liệu và chấp nhận nhất quán cuối cùng.",
      },
      {
        question: "Vì sao BRIN vô dụng nếu bảng bị cập nhật hay xóa nhiều?",
        answer: "BRIN dựa vào việc giá trị trong mỗi khối trang nằm trong khoảng hẹp. Khi hàng mới được chèn vào chỗ trống của các trang cũ, khoảng min và max của mỗi khối bị kéo rộng ra, nên index không loại bỏ được khối nào và truy vấn trở thành quét gần như toàn bảng.",
      },
      {
        question: "Index GiST giúp exclusion constraint thế nào?",
        answer: "Exclusion constraint cần kiểm tra 'không có hàng nào chồng lấn với hàng mới' một cách hiệu quả. GiST hỗ trợ toán tử chồng lấn (&&) trên range, nên DB tìm nhanh các hàng xung đột. Kèm btree_gist để kết hợp với cột so sánh bằng như room_id.",
      },
    ],
  },

  // ---------- 3. Execution plan & tuning ----------
  {
    id: "sql-middle-31",
    level: "middle",
    section: "Execution plan & tuning",
    topics: ["execution-plan", "explain"],
    question: "Khi đọc EXPLAIN ANALYZE, cần chú ý những gì?",
    answer: "So sánh số hàng ước lượng với số hàng thực tế, tìm node chiếm nhiều thời gian nhất, xem kiểu scan và join được chọn, số vòng lặp (loops), và các dấu hiệu spill ra đĩa hoặc đọc buffer lớn.",
    explanation: [
      "EXPLAIN chỉ cho plan dự kiến. EXPLAIN ANALYZE chạy thật và ghi lại thời gian, số hàng cho từng node. Nhớ rằng nó chạy thật, nên với UPDATE hoặc DELETE phải bọc trong BEGIN ... ROLLBACK.",
      "Dấu hiệu quan trọng nhất là rows ước lượng lệch xa rows thực tế (10 lần trở lên). Ước lượng sai làm planner chọn sai thuật toán join và thứ tự join. Tiếp theo là loops: một nested loop chạy 100.000 lần, mỗi lần 0,05ms, cũng thành 5 giây.",
      "Thêm BUFFERS để xem số trang đọc từ cache (shared hit) và từ đĩa (read). Sort Method: external merge hay Batches > 1 ở hash join nghĩa là thiếu work_mem và đang spill ra đĩa. Đọc plan từ node trong cùng ra ngoài, và luôn chạy với dữ liệu, tham số giống production.",
    ],
    example: String.raw`EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 20;
-- Index Scan using idx_orders_customer ... (rows=20 loops=1)
--   Buffers: shared hit=5`,
    followUps: [
      {
        question: "Đọc một node Nested Loop có loops=50000 thế nào?",
        answer: "Thời gian và số hàng hiển thị ở node con là trung bình mỗi vòng, nên phải nhân với loops để ra tổng. Một index scan 0,02ms nhưng chạy 50.000 lần là 1 giây. Thường là dấu hiệu planner ước lượng bên ngoài quá thấp.",
      },
      {
        question: "Sort Method: external merge Disk nghĩa là gì?",
        answer: "Bộ nhớ dành cho sort (work_mem) không đủ nên phải ghi tạm ra đĩa, chậm hơn nhiều. Giải pháp là giảm lượng dữ liệu cần sort (lọc sớm hơn, chọn ít cột hơn), dùng index cung cấp sẵn thứ tự, hoặc tăng work_mem cho riêng truy vấn đó.",
      },
      {
        question: "auto_explain và pg_stat_statements giúp gì trên production?",
        answer: "pg_stat_statements tổng hợp thời gian và số lần chạy theo từng mẫu truy vấn để tìm truy vấn tốn tài nguyên nhất. auto_explain ghi plan của truy vấn chạy quá ngưỡng thời gian vào log, giúp thấy plan thực tế với dữ liệu production mà không cần tái hiện.",
      },
    ],
  },
  {
    id: "sql-middle-02",
    level: "middle",
    section: "Execution plan & tuning",
    topics: ["execution-plan", "seq-scan"],
    question: "Vì sao query có index nhưng planner vẫn chọn sequential scan?",
    answer: "Vì planner ước lượng quét tuần tự rẻ hơn: điều kiện khớp phần lớn bảng, bảng nhỏ, thống kê sai, hoặc predicate không SARGable nên không dùng được index.",
    explanation: [
      "Quét tuần tự đọc các trang liên tiếp, rất hiệu quả với đĩa và read-ahead. Index scan thì mỗi hàng là một lần nhảy tới trang khác của bảng. Khi điều kiện khớp quá khoảng 5–20% số hàng (tùy hệ thống), quét tuần tự thường thắng. Đây là quyết định đúng chứ không phải lỗi.",
      "Các nguyên nhân cần kiểm tra: thống kê cũ (chạy ANALYZE), kiểu tham số khác kiểu cột gây ép kiểu, hàm bọc cột, collation khác với index, hoặc cost parameter không hợp với phần cứng (random_page_cost mặc định 4 là cho HDD, SSD thường đặt 1.1–1.5).",
      "Để chẩn đoán, thử SET enable_seqscan = off trong session test rồi so sánh thời gian thực tế. Nếu index scan thật sự nhanh hơn thì vấn đề nằm ở ước lượng hoặc cost model. Đừng tắt seqscan trên production.",
    ],
    followUps: [
      {
        question: "random_page_cost ảnh hưởng gì tới lựa chọn của planner?",
        answer: "Đó là chi phí ước lượng của một lần đọc trang ngẫu nhiên so với đọc tuần tự (seq_page_cost = 1). Giá trị mặc định 4 hợp với HDD. Trên SSD, đặt khoảng 1.1 đến 1.5 khiến planner ưu tiên index scan hợp lý hơn.",
      },
      {
        question: "Bitmap Heap Scan là gì?",
        answer: "Là cách trung gian giữa index scan và seq scan: engine dùng index để thu thập vị trí các hàng thỏa điều kiện thành bitmap, sắp theo thứ tự trang, rồi đọc các trang theo thứ tự đó. Giảm random I/O khi số hàng khớp ở mức vừa phải, và kết hợp được nhiều index (BitmapAnd, BitmapOr).",
      },
      {
        question: "Bảng nhỏ có cần index không?",
        answer: "Bảng vài trăm hàng nằm gọn trong vài trang, quét tuần tự đã rất rẻ nên planner thường bỏ qua index. Vẫn cần primary key và unique constraint để đảm bảo toàn vẹn, và index cho cột FK nếu bảng sẽ lớn lên.",
      },
    ],
  },
  {
    id: "sql-middle-08",
    level: "middle",
    section: "Execution plan & tuning",
    topics: ["pagination", "keyset"],
    question: "Vì sao OFFSET lớn chậm, và keyset pagination khắc phục ra sao?",
    answer: "OFFSET 100000 vẫn phải đọc và bỏ đi 100.000 hàng trước khi trả kết quả, nên càng về sau càng chậm. Keyset pagination nhớ khóa của hàng cuối trang trước và dùng WHERE (created_at, id) < (?, ?) để nhảy thẳng tới vị trí đó qua index.",
    explanation: [
      "Với keyset, chi phí mỗi trang gần như không đổi bất kể đang ở trang bao nhiêu, vì index cho phép tìm ngay điểm bắt đầu. Cần một thứ tự sắp xếp xác định: thêm cột duy nhất như id để phá hòa, và có index khớp đúng thứ tự đó.",
      "OFFSET còn có lỗi về tính đúng: nếu có hàng mới chèn vào giữa hai lần gọi, trang sau sẽ lặp hoặc bỏ sót bản ghi. Keyset ổn định hơn vì neo vào giá trị khóa chứ không phải vị trí.",
      "Đánh đổi: keyset không nhảy được tới 'trang 57', chỉ đi tiếp hoặc lùi. Nó phù hợp với infinite scroll, API cursor, và export dữ liệu. Nếu UI cần số trang thì giới hạn độ sâu tối đa hoặc kết hợp với tìm kiếm.",
    ],
    example: String.raw`-- Trang đầu
SELECT id, created_at, title FROM posts ORDER BY created_at DESC, id DESC LIMIT 20;
-- Trang sau: truyền (created_at, id) của hàng cuối
SELECT id, created_at, title FROM posts
WHERE (created_at, id) < ('2026-11-10 08:00', 98231)
ORDER BY created_at DESC, id DESC LIMIT 20;`,
    followUps: [
      {
        question: "Cursor cho keyset pagination nên được trả cho client dưới dạng nào?",
        answer: "Một chuỗi mờ (base64 của các giá trị khóa sắp xếp của hàng cuối, có thể ký để chống sửa), để client chỉ việc gửi lại và server có thể thay đổi cách triển khai bên trong mà không phá API.",
      },
      {
        question: "Keyset pagination có hỗ trợ đi lùi trang không?",
        answer: "Có: đảo điều kiện so sánh và hướng sắp xếp để lấy N hàng trước mốc, rồi đảo lại kết quả trước khi trả về. Nhảy thẳng tới trang bất kỳ thì không làm được.",
      },
      {
        question: "Vì sao phải thêm cột duy nhất (id) vào ORDER BY khi phân trang?",
        answer: "Nếu nhiều hàng có cùng created_at, thứ tự giữa chúng không xác định, nên một hàng có thể xuất hiện ở cả hai trang hay bị bỏ sót. Thêm id làm thứ tự xác định hoàn toàn và giúp điều kiện so sánh dạng (created_at, id) chính xác.",
      },
    ],
  },
  {
    id: "sql-middle-44",
    level: "middle",
    section: "Execution plan & tuning",
    topics: ["materialized-view", "aggregation", "caching"],
    question: "Materialized view là gì, khác view thường và bảng tổng hợp tự quản lý thế nào? Làm mới (refresh) nó ra sao mà không chặn người đọc?",
    answer: "View thường chỉ là truy vấn được đặt tên, chạy lại mỗi lần đọc. Materialized view lưu sẵn kết quả xuống đĩa nên đọc rất nhanh, nhưng dữ liệu chỉ mới tới lần refresh gần nhất. REFRESH MATERIALIZED VIEW chặn người đọc trong lúc tính lại. REFRESH ... CONCURRENTLY không chặn đọc nhưng cần một unique index trên view và chậm hơn. Bảng tổng hợp tự quản lý (cập nhật tăng dần theo event hay theo lô) phức tạp hơn nhưng làm mới từng phần được.",
    explanation: [
      "Use case điển hình: dashboard tổng hợp doanh thu theo ngày và theo danh mục từ hàng chục triệu đơn hàng. Truy vấn gốc mất vài giây, còn đọc từ materialized view chỉ vài mili giây. Refresh mỗi 5 phút bằng cron (pg_cron) là đủ cho nhu cầu báo cáo.",
      "Hạn chế của PostgreSQL: refresh luôn tính lại toàn bộ, không có cập nhật tăng dần có sẵn. Với dữ liệu rất lớn, mỗi lần refresh tốn nhiều tài nguyên. Khi đó tự quản lý bảng tổng hợp: chỉ tính lại các ngày có thay đổi (UPSERT theo khóa ngày và danh mục), hay cập nhật theo event.",
      "Một số hệ thống có incremental view maintenance tích hợp sẵn (Materialize, ClickHouse materialized view theo insert, Oracle fast refresh), hoặc dùng extension pg_ivm. Đánh giá theo yêu cầu độ tươi của dữ liệu và chi phí tính toán.",
    ],
    example: String.raw`CREATE MATERIALIZED VIEW daily_revenue AS
SELECT date_trunc('day', created_at) AS day, category_id, sum(total) AS revenue, count(*) AS orders
FROM orders WHERE status = 'paid'
GROUP BY 1, 2;

CREATE UNIQUE INDEX ON daily_revenue (day, category_id);
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_revenue;  -- không chặn người đọc`,
    followUps: [
      {
        question: "REFRESH CONCURRENTLY hoạt động thế nào và vì sao cần unique index?",
        answer: "Nó tính kết quả mới vào bảng tạm, so sánh với dữ liệu hiện tại theo unique index để tìm hàng thêm, sửa, xóa, rồi áp dụng các khác biệt đó. Không có khóa duy nhất thì không xác định được hàng nào tương ứng với hàng nào.",
      },
      {
        question: "Materialized view có tự dùng index không?",
        answer: "Có, nó là một relation thật nên tạo index được như bảng thường và truy vấn sẽ dùng chúng. Đây là lợi thế so với cache ở tầng application cho dữ liệu cần lọc và sắp xếp.",
      },
      {
        question: "Khi nào nên cache ở application thay vì materialized view?",
        answer: "Khi kết quả gắn với từng người dùng hay tham số nhiều biến thể, cần TTL ngắn khác nhau, hay muốn giảm tải đọc khỏi DB hoàn toàn. Materialized view hợp với tổng hợp dùng chung, cần truy vấn linh hoạt bằng SQL trên kết quả.",
      },
    ],
  },
  {
    id: "sql-middle-32",
    level: "middle",
    section: "Execution plan & tuning",
    topics: ["prepared-statement", "security", "sql-injection"],
    question: "Parameterized query (prepared statement) bảo vệ khỏi SQL injection thế nào, có những phần nào của câu lệnh không tham số hóa được, và nó ảnh hưởng gì tới plan cache?",
    answer: "Để chống SQL injection: tham số được gửi tách khỏi câu lệnh nên không bao giờ bị hiểu là mã SQL. Ngoài ra DB có thể tái sử dụng plan đã parse cho các lần gọi sau.",
    explanation: [
      "Nối chuỗi kiểu \"... WHERE email = '\" + input + \"'\" cho phép kẻ tấn công nhập ' OR '1'='1 để đổi logic, hoặc '; DROP TABLE ... với driver cho phép nhiều câu lệnh. Escape thủ công rất dễ sót trường hợp, như encoding hay kiểu số. Tham số hóa giải quyết tận gốc.",
      "Tham số chỉ thay được giá trị, không thay được tên bảng, tên cột hay hướng ORDER BY. Với những phần động đó phải dùng whitelist: ánh xạ input của người dùng sang một tập tên cột hợp lệ được khai báo trong code.",
      "ORM cũng không miễn nhiễm. Các API raw query hay order(params[:sort]) vẫn có thể bị injection nếu truyền chuỗi thô.",
    ],
    followUps: [
      {
        question: "Sắp xếp theo cột do người dùng chọn thì làm thế nào cho an toàn?",
        answer: "Tham số không thay được tên cột hay hướng sắp xếp. Ánh xạ input sang danh sách cột hợp lệ khai báo sẵn trong code (whitelist), và từ chối mọi giá trị khác.",
      },
      {
        question: "Prepared statement ở phía server có lợi gì về hiệu năng, và có rủi ro gì?",
        answer: "Câu lệnh được parse và lập plan một lần rồi dùng lại, giảm CPU. Rủi ro là plan chung (generic plan) có thể không tốt với các giá trị tham số khác nhau (dữ liệu lệch), dẫn tới truy vấn chậm bất ngờ với một số tham số.",
      },
      {
        question: "Dùng PgBouncer ở chế độ transaction với prepared statement có vấn đề gì?",
        answer: "Prepared statement gắn với một kết nối server, mà ở chế độ transaction pooling mỗi transaction có thể dùng kết nối khác, nên lỗi 'prepared statement does not exist'. PgBouncer 1.21 trở lên hỗ trợ theo dõi prepared statement ở chế độ này. Với bản cũ, tắt server-side prepare ở driver.",
      },
    ],
  },
  {
    id: "sql-senior-01",
    level: "senior",
    section: "Execution plan & tuning",
    topics: ["execution-plan", "cardinality", "statistics"],
    question: "Bạn chẩn đoán và khắc phục cardinality estimate sai như thế nào?",
    answer: "So sánh rows ước lượng với rows thực tế trong EXPLAIN ANALYZE để tìm node lệch đầu tiên. Sau đó kiểm tra thống kê cũ, các cột tương quan với nhau, data skew, hay predicate phức tạp. Khắc phục bằng ANALYZE, tăng statistics target, extended statistics, hoặc viết lại query.",
    explanation: [
      "Planner mặc định giả định các cột độc lập. Với WHERE city = 'Hà Nội' AND country = 'VN', nó nhân hai selectivity với nhau và ước lượng quá thấp, vì hai cột tương quan hoàn toàn. CREATE STATISTICS (dependencies, ndistinct) trên nhóm cột giúp planner hiểu quan hệ này.",
      "Data skew: một tenant chiếm 40% dữ liệu trong khi các tenant khác rất nhỏ. Histogram mặc định 100 bucket có thể không bắt được. Tăng ALTER TABLE ... ALTER COLUMN ... SET STATISTICS 1000 rồi ANALYZE.",
      "Hàm, biểu thức, và JOIN qua nhiều bảng làm sai số khuếch đại theo cấp số nhân. Khi thống kê không cứu được, có thể tách thành CTE MATERIALIZED, dùng bảng tạm có ANALYZE, hoặc thêm expression index (index trên biểu thức sẽ có thống kê riêng). Đo lại sau mỗi thay đổi.",
    ],
    example: String.raw`CREATE STATISTICS addr_stats (dependencies, ndistinct) ON city, country FROM addresses;
ANALYZE addresses;`,
    followUps: [
      {
        question: "default_statistics_target ảnh hưởng gì?",
        answer: "Quyết định số mẫu và số bucket histogram ANALYZE thu thập (mặc định 100). Tăng giúp ước lượng chính xác hơn cho cột có phân bố lệch, đổi lại ANALYZE chậm hơn và planning tốn hơn một chút. Nên tăng có chọn lọc cho từng cột.",
      },
      {
        question: "Autovacuum có tự ANALYZE không, và khi nào cần chạy tay?",
        answer: "Có, theo ngưỡng thay đổi (autovacuum_analyze_scale_factor). Nên chạy ANALYZE tay ngay sau khi nạp hay xóa lượng lớn dữ liệu, sau khi tạo bảng mới được nạp dữ liệu, và sau khi nâng cấp phiên bản lớn (pg_upgrade không mang theo thống kê).",
      },
      {
        question: "Bảng tạm (temporary table) có thống kê không?",
        answer: "Autovacuum không xử lý bảng tạm, nên nếu không ANALYZE thủ công thì planner dùng giả định mặc định, có thể chọn plan rất tệ. Luôn ANALYZE bảng tạm sau khi nạp dữ liệu nếu dùng nó trong join phức tạp.",
      },
    ],
  },
  {
    id: "sql-senior-11",
    level: "senior",
    section: "Execution plan & tuning",
    topics: ["query-tuning", "memory", "work-mem"],
    question: "Vì sao tăng memory cho query (như work_mem) không phải lúc nào cũng cải thiện toàn hệ thống?",
    answer: "Vì work_mem được cấp cho mỗi phép sort hoặc hash trong mỗi query, không phải cho mỗi server. Tăng toàn cục có thể nhân lên hàng trăm lần khi nhiều kết nối chạy cùng lúc, gây OOM hoặc đẩy page cache ra ngoài.",
    explanation: [
      "Một query có 3 hash join và 2 sort có thể dùng tới 5 × work_mem, có thể nhiều hơn khi chạy parallel. 200 kết nối × 5 × 64MB đã là 64GB. Hệ điều hành sẽ kill process hoặc swap, và cả cluster chậm đi chứ không chỉ một query.",
      "Cách làm an toàn: giữ giá trị toàn cục vừa phải, rồi SET LOCAL work_mem = '256MB' trong transaction của riêng các báo cáo nặng đã biết trước. Kết hợp giới hạn số kết nối bằng pool.",
      "Bộ nhớ dành cho page cache của OS và shared_buffers cũng quan trọng không kém. Lấy bớt RAM cho work_mem có thể làm tăng đọc đĩa cho mọi query khác. Đo trước và sau bằng temp file stats (log_temp_files) và tỉ lệ cache hit.",
    ],
    followUps: [
      {
        question: "Làm sao biết query đang thiếu work_mem?",
        answer: "EXPLAIN ANALYZE cho thấy Sort Method external merge hay Hash có Batches lớn hơn 1. Bật log_temp_files để ghi lại các file tạm được tạo, và theo dõi temp_bytes trong pg_stat_database.",
      },
      {
        question: "hash_mem_multiplier là gì?",
        answer: "Từ PostgreSQL 13, hash join và hash aggregate được phép dùng tới work_mem nhân hệ số này (mặc định 2 từ bản 15), vì hash spill ra đĩa đắt hơn sort spill. Điều chỉnh nó thay vì tăng work_mem chung.",
      },
      {
        question: "shared_buffers nên đặt bao nhiêu?",
        answer: "Thường khoảng 25% RAM, phần còn lại để cho page cache của OS (PostgreSQL dựa vào cả hai lớp cache). Đặt quá lớn có thể gây cache hai lần và checkpoint nặng hơn. Đo tỉ lệ cache hit và I/O thay vì theo công thức cứng.",
      },
    ],
  },
  {
    id: "sql-senior-25",
    level: "senior",
    section: "Execution plan & tuning",
    topics: ["execution-plan", "plan-regression", "parameter-sniffing"],
    question: "Một query đang nhanh bỗng chậm gấp 100 lần mà code không đổi. Bạn điều tra ra sao?",
    answer: "Gần như chắc chắn plan đã đổi. Nguyên nhân thường gặp: thống kê vừa được cập nhật hoặc đã quá cũ, dữ liệu tăng vượt ngưỡng, plan cache chọn theo tham số không điển hình (parameter sniffing hoặc generic plan), hoặc index bị xóa hay INVALID.",
    explanation: [
      "Bước 1: lấy plan hiện tại (auto_explain, pg_stat_statements, Query Store) và so với plan cũ nếu có lưu. Xem node nào đổi thuật toán, thường là nested loop thay cho hash join do ước lượng quá thấp.",
      "Parameter sniffing: SQL Server và Oracle tạo plan dựa trên giá trị tham số lần đầu. Nếu lần đầu là một tenant nhỏ, plan nested loop sẽ thảm họa với tenant lớn. PostgreSQL chuyển sang generic plan sau 5 lần thực thi prepared statement, và cũng có thể gặp chuyện tương tự. Có thể đặt plan_cache_mode = force_custom_plan cho query đó.",
      "Khắc phục ngắn hạn: ANALYZE bảng liên quan, hoặc ghim plan (Query Store, pg_hint_plan). Dài hạn: thêm extended statistics, index phù hợp, và giám sát hồi quy plan bằng cách so sánh latency p95 theo từng query fingerprint.",
    ],
    followUps: [
      {
        question: "plan_cache_mode trong PostgreSQL có các giá trị nào?",
        answer: "auto (mặc định: 5 lần đầu dùng custom plan, sau đó chuyển sang generic nếu chi phí không tệ hơn nhiều), force_custom_plan (luôn lập plan theo giá trị tham số thật) và force_generic_plan. Có thể đặt riêng cho từng session hay role.",
      },
      {
        question: "Ghim plan (plan pinning) có rủi ro gì?",
        answer: "Plan tốt hôm nay có thể tệ khi dữ liệu thay đổi phân bố hay quy mô. Plan bị ghim không thích nghi được. Dùng ghim như biện pháp tạm, kèm việc sửa gốc (thống kê, index, viết lại query) và xem lại định kỳ.",
      },
      {
        question: "Phát hiện hồi quy plan sớm bằng cách nào?",
        answer: "Theo dõi latency p95 theo từng query fingerprint từ pg_stat_statements hay APM, cảnh báo khi một query tăng đột biến, và lưu plan định kỳ (auto_explain) để so sánh trước và sau. Với SQL Server, Query Store làm sẵn việc này.",
      },
    ],
  },
  {
    id: "sql-senior-31",
    level: "senior",
    section: "Execution plan & tuning",
    topics: ["count", "performance", "mvcc"],
    question: "Vì sao SELECT COUNT(*) trên bảng lớn chậm trong PostgreSQL, và xử lý thế nào khi UI cần hiển thị tổng số?",
    answer: "Do MVCC, mỗi transaction có thể thấy tập hàng khác nhau, nên DB không lưu sẵn một con số tổng mà phải quét bảng hoặc index. Có thể dùng số ước lượng từ thống kê, bảng counter cập nhật bằng trigger hoặc event, hoặc bỏ hiển thị tổng chính xác.",
    explanation: [
      "Khác với MyISAM ngày trước, các engine MVCC phải kiểm tra từng hàng xem có visible với snapshot hiện tại không. Index-only scan giúp được phần nào nếu visibility map đầy đủ, nhưng vẫn là O(n).",
      "Với UI 'khoảng 1,2 triệu kết quả', ước lượng từ pg_class.reltuples hoặc từ EXPLAIN là đủ và gần như miễn phí. Với số cần chính xác theo từng tenant, duy trì bảng counter riêng. Nhưng chú ý counter nóng gây contention, nên chia shard counter hoặc cộng dồn theo batch.",
      "Nhiều sản phẩm bỏ hẳn 'trang X / Y' và chỉ hiển thị 'xem thêm' (kết hợp keyset pagination). Đây thường là giải pháp đơn giản và rẻ nhất. Hãy hỏi lại xem người dùng có thật sự cần con số chính xác không.",
    ],
    example: String.raw`-- Ước lượng nhanh
SELECT reltuples::bigint AS estimate FROM pg_class WHERE relname = 'orders';`,
    followUps: [
      {
        question: "Ước lượng số hàng cho một truy vấn có điều kiện (không phải cả bảng) thế nào?",
        answer: "Chạy EXPLAIN (không ANALYZE) và đọc rows ước lượng ở node trên cùng. Nhanh và đủ cho hiển thị 'khoảng X kết quả', nhưng có thể sai nhiều khi điều kiện phức tạp.",
      },
      {
        question: "Counter riêng cập nhật bằng trigger có vấn đề gì?",
        answer: "Mọi INSERT và DELETE cùng cập nhật một hàng counter, nên tạo contention nghiêm trọng khi ghi nhiều. Giải pháp là chia counter thành nhiều shard rồi cộng khi đọc, hoặc cập nhật bất đồng bộ theo lô.",
      },
      {
        question: "MySQL InnoDB có COUNT(*) nhanh hơn PostgreSQL không?",
        answer: "Không, InnoDB cũng dùng MVCC nên vẫn phải quét (thường là index thứ cấp nhỏ nhất). Chỉ MyISAM cũ mới lưu sẵn số hàng, đổi lại không có transaction.",
      },
    ],
  },

  // ---------- 4. Transaction & isolation ----------
  {
    id: "sql-middle-33",
    level: "middle",
    section: "Transaction & isolation",
    topics: ["isolation", "anomalies"],
    question: "ACID thực sự đảm bảo gì và không đảm bảo gì? Các anomaly dirty read, non-repeatable read, phantom read, lost update là gì và xảy ra ở isolation level nào?",
    answer: "Dirty read: đọc dữ liệu chưa commit. Non-repeatable read: đọc lại một hàng thấy giá trị khác. Phantom: chạy lại cùng điều kiện thấy thêm hoặc mất hàng. Lost update: hai transaction cùng đọc rồi ghi đè, làm mất cập nhật của nhau.",
    explanation: [
      "ACID: Atomicity (tất cả hoặc không gì cả), Consistency (giữ các ràng buộc khai báo trong DB), Isolation (cách ly giữa các transaction đồng thời, mức độ tùy isolation level), Durability (commit rồi thì không mất). ACID không có nghĩa mọi transaction đều được tuần tự hóa: hầu hết DB mặc định Read Committed hay Repeatable Read, và vẫn cho phép một số anomaly. Nó cũng không bảo vệ các bước gọi hệ thống bên ngoài nằm trong transaction.",
      "Dirty read: đọc dữ liệu của transaction chưa commit. Non-repeatable read: đọc lại cùng một hàng trong một transaction thấy giá trị khác. Phantom: chạy lại cùng điều kiện thấy thêm hay mất hàng. Lost update: hai transaction cùng đọc rồi ghi đè, làm mất cập nhật của nhau, ví dụ hai bên cùng đọc stock = 10 rồi cùng ghi 9.",
      "Phantom nguy hiểm vì khóa từng hàng không ngăn được: T1 đếm số booking trong khung giờ được 0 nên chèn, T2 cũng đếm được 0 rồi chèn, kết quả trùng lịch. Lúc kiểm tra chưa có hàng nào để khóa.",
      "Mỗi isolation level ngăn một tập anomaly khác nhau, và cách triển khai khác nhau giữa các DB. Repeatable Read của PostgreSQL thực chất là snapshot isolation: ngăn được phantom nhưng vẫn để lọt write skew. Phải đọc tài liệu của đúng engine đang dùng.",
    ],
    followUps: [
      {
        question: "Chữ C trong ACID có bảo vệ quy tắc nghiệp vụ như 'số dư không âm' không?",
        answer: "Chỉ khi quy tắc được khai báo trong DB (CHECK, FK, UNIQUE, trigger). Quy tắc chỉ nằm trong code application theo kiểu 'kiểm tra rồi ghi' vẫn có thể bị phá bởi race condition giữa các transaction đồng thời.",
      },
      {
        question: "Durability phụ thuộc vào những cấu hình nào?",
        answer: "fsync của WAL khi commit (synchronous_commit trong PostgreSQL, innodb_flush_log_at_trx_commit trong MySQL), phần cứng có ghi thật xuống đĩa không (cache ghi có pin), và replication đồng bộ nếu muốn sống sót khi mất cả máy. Giảm các cấu hình này để nhanh hơn là đánh đổi độ bền.",
      },
      {
        question: "Đọc trong transaction ở Read Committed có thấy dữ liệu do chính transaction đó ghi không?",
        answer: "Có, transaction luôn thấy thay đổi của chính nó, kèm dữ liệu đã commit của các transaction khác tại thời điểm từng câu lệnh bắt đầu.",
      },
    ],
  },
  {
    id: "sql-middle-05",
    level: "middle",
    section: "Transaction & isolation",
    topics: ["isolation", "mvcc"],
    question: "Read Committed khác Repeatable Read thế nào?",
    answer: "Read Committed lấy snapshot mới cho từng câu lệnh, nên hai lần đọc trong cùng transaction có thể thấy dữ liệu khác nhau. Repeatable Read giữ một snapshot cho cả transaction, nên mọi lần đọc đều nhất quán với thời điểm bắt đầu.",
    explanation: [
      "Read Committed phù hợp với phần lớn request OLTP ngắn: ít xung đột, không cần retry. Nhưng một báo cáo gồm nhiều câu SELECT có thể ra số liệu không khớp nhau, vì dữ liệu thay đổi giữa các câu.",
      "Repeatable Read (snapshot) cho một góc nhìn ổn định, hợp với báo cáo, export, và logic đọc nhiều lần. Trong PostgreSQL, nếu bạn UPDATE một hàng mà transaction khác đã sửa và commit sau khi snapshot được lấy, bạn sẽ nhận lỗi serialization failure và phải retry.",
      "MySQL InnoDB mặc định Repeatable Read nhưng hành vi khác: câu đọc thường dùng snapshot, còn UPDATE hoặc SELECT ... FOR UPDATE đọc bản mới nhất và dùng gap lock. Đừng giả định hai DB cùng tên level thì hành xử như nhau.",
    ],
    followUps: [
      {
        question: "Read Committed có tránh được lost update không?",
        answer: "Không với mẫu 'đọc ra application rồi ghi lại'. Nhưng UPDATE ... SET x = x - 1 thì an toàn vì câu UPDATE đọc lại giá trị mới nhất và khóa hàng. Vấn đề chỉ xảy ra khi giá trị được tính ở application dựa trên lần đọc trước.",
      },
      {
        question: "Báo cáo gồm nhiều câu SELECT cần số liệu khớp nhau thì chọn isolation level nào?",
        answer: "Repeatable Read (snapshot) hay transaction READ ONLY ở mức đó, để mọi câu đọc thấy cùng một thời điểm. Trong PostgreSQL có thể dùng SERIALIZABLE READ ONLY DEFERRABLE cho báo cáo dài mà không bị hủy vì xung đột.",
      },
      {
        question: "Isolation level mặc định của PostgreSQL, MySQL và SQL Server là gì?",
        answer: "PostgreSQL và SQL Server mặc định Read Committed (SQL Server có tùy chọn READ_COMMITTED_SNAPSHOT dùng MVCC thay vì khóa đọc), MySQL InnoDB mặc định Repeatable Read với gap lock và next-key lock.",
      },
    ],
  },
  {
    id: "sql-middle-34",
    level: "middle",
    section: "Transaction & isolation",
    topics: ["lost-update", "optimistic-locking", "atomic-update"],
    question: "Có những cách nào chống lost update?",
    answer: "(1) Cập nhật nguyên tử ngay trong DB: UPDATE ... SET stock = stock - 1 WHERE stock > 0. (2) Khóa bi quan: SELECT ... FOR UPDATE. (3) Khóa lạc quan: cột version, UPDATE ... WHERE version = ?, rồi kiểm tra số hàng bị ảnh hưởng. (4) Isolation level cao hơn kèm retry.",
    explanation: [
      "Cập nhật nguyên tử là lựa chọn tốt nhất khi logic diễn đạt được bằng SQL: không round-trip, không lock lâu, và điều kiện WHERE đóng vai bộ kiểm tra. Nếu affected rows = 0 nghĩa là hết hàng.",
      "Khóa lạc quan hợp với trường hợp người dùng sửa form trong vài phút. Không thể giữ lock lâu như vậy, nên khi lưu thì kiểm tra version. Nếu đã bị người khác đổi thì báo xung đột để người dùng tải lại. JPA hỗ trợ sẵn bằng @Version.",
      "Khóa bi quan hợp khi xung đột thường xuyên và thao tác ngắn, cần đọc rồi tính toán phức tạp trước khi ghi. Nhược điểm là các transaction phải xếp hàng chờ nhau và có nguy cơ deadlock.",
    ],
    example: String.raw`-- Atomic
UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0;
-- Optimistic
UPDATE documents SET body = ?, version = version + 1
WHERE id = ? AND version = ?;  -- 0 rows => xung đột`,
    followUps: [
      {
        question: "Khi nào chọn optimistic thay vì pessimistic locking?",
        answer: "Optimistic khi xung đột hiếm và thời gian giữa đọc và ghi dài (người dùng sửa form). Pessimistic khi xung đột thường xuyên và thao tác ngắn (trừ số dư nóng), vì optimistic với xung đột cao sẽ retry liên tục.",
      },
      {
        question: "Optimistic locking qua API REST cần truyền version thế nào?",
        answer: "Gửi version (hay ETag) cùng dữ liệu cho client, client gửi lại khi cập nhật (body hay header If-Match), server dùng chính giá trị đó trong điều kiện WHERE. Nếu server đọc lại entity mới nhất rồi mới áp thay đổi thì mất tác dụng.",
      },
      {
        question: "Atomic update có trả về được giá trị mới không?",
        answer: "Có: PostgreSQL dùng RETURNING (UPDATE ... SET stock = stock - 1 WHERE ... RETURNING stock), SQL Server dùng OUTPUT, MySQL thì đọc lại trong cùng transaction hay dùng biến. Như vậy không cần câu SELECT riêng có race condition.",
      },
    ],
  },
  {
    id: "sql-middle-14",
    level: "middle",
    section: "Transaction & isolation",
    topics: ["locking", "select-for-update"],
    question: "SELECT ... FOR UPDATE dùng cho tình huống nào và cần lưu ý gì?",
    answer: "Dùng khi transaction cần đọc một hàng rồi quyết định cập nhật dựa trên giá trị đó, và phải chặn transaction khác sửa hàng đó giữa hai bước. Giữ transaction thật ngắn, không gọi network khi đang giữ lock.",
    explanation: [
      "FOR UPDATE khóa các hàng trả về cho tới khi commit hoặc rollback. Transaction khác muốn sửa hoặc FOR UPDATE cùng hàng sẽ phải chờ. Ví dụ điển hình: trừ số dư ví, chuyển trạng thái đơn hàng theo state machine.",
      "Lỗi hay gặp: SELECT FOR UPDATE, rồi gọi API thanh toán mất 3 giây, rồi mới UPDATE. Suốt 3 giây đó mọi request khác cho cùng bản ghi phải xếp hàng, connection pool cạn dần, và một sự cố nhỏ ở bên thứ ba lan thành sự cố DB.",
      "Các biến thể: FOR UPDATE NOWAIT báo lỗi ngay nếu hàng đang bị khóa. SKIP LOCKED bỏ qua hàng đang bị khóa, hợp với hàng đợi job. FOR NO KEY UPDATE / FOR SHARE (PostgreSQL) là các mức khóa nhẹ hơn, ít chặn FK check hơn. Luôn đặt lock_timeout để không chờ vô hạn.",
    ],
    example: String.raw`BEGIN;
SELECT balance FROM wallets WHERE id = 1 FOR UPDATE;
-- kiểm tra số dư trong app
UPDATE wallets SET balance = balance - 100 WHERE id = 1;
COMMIT;`,
    followUps: [
      {
        question: "FOR UPDATE và FOR NO KEY UPDATE khác nhau thế nào trong PostgreSQL?",
        answer: "FOR UPDATE khóa mạnh nhất, chặn cả việc kiểm tra FK từ bảng con (FOR KEY SHARE). FOR NO KEY UPDATE dùng khi không đổi khóa chính, nên không chặn INSERT vào bảng con tham chiếu tới hàng đó. Đây cũng là khóa mà UPDATE thường tự lấy.",
      },
      {
        question: "NOWAIT và lock_timeout khác nhau thế nào?",
        answer: "NOWAIT báo lỗi ngay nếu hàng đang bị khóa. lock_timeout chờ tối đa một khoảng thời gian rồi báo lỗi. Cả hai giúp tránh treo vô hạn khi có transaction giữ khóa lâu.",
      },
      {
        question: "SELECT FOR UPDATE trên một hàng chưa tồn tại thì sao?",
        answer: "Không khóa được gì vì không có hàng. Hai transaction cùng kiểm tra 'chưa có thì tạo' vẫn có thể cùng tạo. Cần unique constraint kèm INSERT ... ON CONFLICT, hoặc khóa một hàng cha đại diện.",
      },
    ],
  },
  {
    id: "sql-middle-06",
    level: "middle",
    section: "Transaction & isolation",
    topics: ["locking", "deadlock"],
    question: "Deadlock xảy ra thế nào và application nên xử lý ra sao?",
    answer: "Deadlock xảy ra khi hai transaction mỗi bên giữ một lock mà bên kia cần. DB phát hiện và hủy một bên. Application nên khóa theo thứ tự nhất quán, giữ transaction ngắn, và retry transaction bị hủy (có giới hạn, có backoff).",
    explanation: [
      "Ví dụ: T1 khóa account A rồi xin B, đồng thời T2 khóa B rồi xin A. Cách phòng hiệu quả nhất là luôn khóa theo thứ tự xác định, như id tăng dần. Chuyển tiền từ A sang B hay B sang A đều khóa min(id) trước.",
      "Deadlock còn đến từ những chỗ ít ai để ý: FK check lấy share lock trên bảng cha, cập nhật cùng tập hàng nhưng theo thứ tự khác do không có ORDER BY, hay gap lock trong MySQL khi INSERT vào cùng khoảng.",
      "DB hủy một transaction với lỗi riêng (PostgreSQL 40P01, MySQL 1213). Application cần retry toàn bộ transaction từ đầu, không chỉ câu lệnh lỗi. Ghi log và theo dõi tần suất: deadlock thường xuyên là dấu hiệu thiết kế cần sửa, không phải chuyện chỉ cần retry.",
    ],
    followUps: [
      {
        question: "Đọc deadlock report trong PostgreSQL hay MySQL thế nào?",
        answer: "Log cho biết hai (hoặc nhiều) process, câu lệnh mỗi bên đang chạy, khóa đang giữ và khóa đang chờ. Từ đó suy ra thứ tự lấy khóa ngược nhau. MySQL dùng SHOW ENGINE INNODB STATUS để xem deadlock gần nhất.",
      },
      {
        question: "UPDATE nhiều hàng không có ORDER BY có thể gây deadlock thế nào?",
        answer: "Hai câu UPDATE cùng tập hàng nhưng engine duyệt theo thứ tự khác nhau (do plan khác nhau), mỗi bên khóa một phần rồi chờ phần còn lại. Khóa trước theo thứ tự cố định (SELECT ... ORDER BY id FOR UPDATE) giúp tránh.",
      },
      {
        question: "Deadlock timeout của PostgreSQL là gì?",
        answer: "deadlock_timeout (mặc định 1 giây) là thời gian chờ khóa trước khi PostgreSQL bắt đầu kiểm tra có deadlock hay không. Kiểm tra tốn kém nên không chạy ngay. Nó không phải là thời gian chờ khóa tối đa, đó là lock_timeout.",
      },
    ],
  },
  {
    id: "sql-senior-26",
    level: "senior",
    section: "Transaction & isolation",
    topics: ["locking", "skip-locked", "job-queue"],
    question: "Làm hàng đợi job trên SQL thế nào để nhiều worker cùng lấy việc mà không giẫm chân nhau?",
    answer: "Dùng SELECT ... FOR UPDATE SKIP LOCKED LIMIT n: mỗi worker khóa một lô job chưa ai khóa, bỏ qua job đang bị worker khác giữ. Kèm partial index trên job pending, timeout hoặc lease cho job treo, và xử lý idempotent.",
    explanation: [
      "Không có SKIP LOCKED thì mọi worker cùng tranh hàng đầu tiên và phải xếp hàng chờ nhau, nên throughput chỉ bằng một worker. SKIP LOCKED cho mỗi worker một lô khác nhau, gần như không có contention.",
      "Hai mô hình: (a) giữ transaction trong lúc xử lý. Đơn giản, crash thì lock tự nhả, nhưng transaction dài gây bloat và chiếm connection. (b) Claim nhanh bằng cách UPDATE status = 'running', locked_until = now() + interval, commit, xử lý, rồi cập nhật kết quả. Cần một tiến trình thu hồi job quá hạn lease.",
      "Mô hình này hợp với khoảng vài nghìn job mỗi giây. Lớn hơn thì cân nhắc message broker chuyên dụng. Vì có thể xử lý lại sau crash, job phải idempotent.",
    ],
    example: String.raw`WITH next AS (
  SELECT id FROM jobs
  WHERE status = 'pending' AND run_at <= now()
  ORDER BY run_at
  LIMIT 10
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs SET status = 'running', locked_until = now() + interval '5 minutes'
FROM next WHERE jobs.id = next.id
RETURNING jobs.*;`,
    followUps: [
      {
        question: "Một job bị kẹt ở trạng thái running vì worker crash, thu hồi thế nào?",
        answer: "Lưu locked_until hay heartbeat. Một tiến trình định kỳ đưa job quá hạn về pending (có tăng số lần thử), và chuyển sang failed khi vượt giới hạn. Job phải idempotent vì có thể đã chạy một phần.",
      },
      {
        question: "Hàng đợi trên PostgreSQL có vấn đề gì về bloat?",
        answer: "Job liên tục được tạo, cập nhật trạng thái rồi xóa, sinh rất nhiều tuple chết. Cần autovacuum mạnh tay cho bảng này, partial index cho job pending, và có thể partition theo thời gian để xóa job cũ bằng DROP PARTITION.",
      },
      {
        question: "LISTEN/NOTIFY giúp gì cho hàng đợi trên PostgreSQL?",
        answer: "Worker có thể chờ thông báo khi có job mới thay vì polling liên tục, giảm độ trễ và tải. Nhưng NOTIFY không bền (mất nếu không ai đang nghe), nên vẫn cần polling định kỳ làm dự phòng.",
      },
    ],
  },
  {
    id: "sql-senior-03",
    level: "senior",
    section: "Transaction & isolation",
    topics: ["mvcc", "vacuum", "bloat"],
    question: "MVCC tạo bloat như thế nào, và làm sao kiểm soát?",
    answer: "Trong PostgreSQL, UPDATE và DELETE không ghi đè mà tạo phiên bản mới, đánh dấu phiên bản cũ là chết. Bản ghi chết chỉ được dọn khi không còn transaction nào cần tới. Transaction chạy lâu, autovacuum không theo kịp, hay replication slot bị bỏ quên đều làm bảng và index phình to.",
    explanation: [
      "VACUUM chỉ xóa được tuple chết có xmax cũ hơn transaction đang mở lâu nhất trong cluster. Chỉ một session 'idle in transaction' từ 3 giờ trước cũng chặn việc dọn dẹp trên mọi bảng. Query chậm dần, index to ra, và cache hit giảm.",
      "Theo dõi n_dead_tup và last_autovacuum trong pg_stat_user_tables, cùng age(backend_xmin) trong pg_stat_activity. Đặt idle_in_transaction_session_timeout, và tinh chỉnh autovacuum riêng cho bảng ghi nhiều (scale_factor thấp hơn, cost_limit cao hơn).",
      "Bloat đã xảy ra thì VACUUM thường không trả lại dung lượng cho OS. Cần pg_repack hoặc REINDEX CONCURRENTLY để thu gọn mà không khóa lâu. Ngoài ra phải canh transaction ID wraparound: nếu vacuum không chạy được lâu ngày, DB sẽ buộc phải dừng ghi để bảo vệ dữ liệu.",
    ],
    followUps: [
      {
        question: "Transaction ID wraparound là gì?",
        answer: "PostgreSQL dùng transaction id 32 bit. Nếu VACUUM không 'đóng băng' (freeze) các hàng cũ kịp thời, bộ đếm có thể quay vòng và dữ liệu cũ trông như của tương lai. Để bảo vệ, PostgreSQL buộc dừng ghi khi gần tới ngưỡng. Theo dõi age(datfrozenxid).",
      },
      {
        question: "Replication slot bị bỏ quên ảnh hưởng gì tới VACUUM?",
        answer: "Slot giữ lại WAL và (với hot_standby_feedback hay logical slot) giữ xmin, ngăn VACUUM dọn tuple chết. Đĩa đầy dần và bloat tăng. Giám sát pg_replication_slots và đặt max_slot_wal_keep_size.",
      },
      {
        question: "pg_repack khác VACUUM FULL thế nào?",
        answer: "VACUUM FULL viết lại bảng nhưng giữ khóa ACCESS EXCLUSIVE suốt quá trình, chặn mọi truy cập. pg_repack tạo bản sao mới trong khi vẫn cho đọc ghi, đồng bộ thay đổi qua trigger, rồi hoán đổi với khóa ngắn.",
      },
    ],
  },
  {
    id: "sql-senior-02",
    level: "senior",
    section: "Transaction & isolation",
    topics: ["isolation", "serializable", "retry"],
    question: "Vì sao dùng Serializable vẫn phải có retry ở application?",
    answer: "Serializable (như SSI trong PostgreSQL) không chặn mọi xung đột bằng lock. Nó phát hiện các cặp transaction có thể tạo kết quả không tuần tự được và hủy một bên với lỗi serialization failure. Application phải chạy lại toàn bộ transaction đó.",
    explanation: [
      "Lỗi SQLSTATE 40001 là một phần bình thường của hợp đồng Serializable, không phải sự cố. Code cần bọc logic transaction trong hàm có thể gọi lại nhiều lần: đọc lại dữ liệu, tính lại, ghi lại. Không được chỉ chạy lại câu lệnh cuối.",
      "Hệ quả thiết kế: trong transaction không được có side effect bên ngoài (gửi email, gọi API) vì sẽ chạy lặp khi retry. Giới hạn số lần retry, dùng backoff có jitter, và đo tỉ lệ abort. Tỉ lệ cao cho thấy contention cần giảm từ thiết kế dữ liệu.",
      "Đổi lại, Serializable cho phép viết logic 'kiểm tra rồi ghi' mà không phải nghĩ tới mọi kiểu race condition, đặc biệt là write skew và phantom. Với nghiệp vụ tài chính phức tạp, đây thường là lựa chọn đơn giản và an toàn hơn so với tự khóa thủ công.",
    ],
    followUps: [
      {
        question: "Viết hàm retry cho transaction Serializable cần chú ý gì?",
        answer: "Chạy lại toàn bộ transaction từ đầu (đọc lại dữ liệu), chỉ retry với lỗi 40001 hay 40P01, giới hạn số lần, có backoff ngẫu nhiên, và không để side effect bên ngoài nằm trong phần có thể chạy lại.",
      },
      {
        question: "SSI của PostgreSQL phát hiện xung đột bằng cách nào?",
        answer: "Theo dõi các phụ thuộc đọc-ghi giữa các transaction đồng thời bằng predicate lock (khóa SIRead, không chặn ai). Khi phát hiện một cấu trúc phụ thuộc nguy hiểm có thể tạo kết quả không tuần tự được, nó hủy một transaction.",
      },
      {
        question: "Serializable có làm giảm hiệu năng nhiều không?",
        answer: "Thường chi phí chính là tỉ lệ abort khi có tranh chấp, chứ không phải overhead theo dõi. Với tải ít xung đột, chênh lệch nhỏ. Transaction ngắn và đánh index đúng (predicate lock thô hơn khi quét tuần tự) giúp giảm abort.",
      },
    ],
  },
  {
    id: "sql-senior-27",
    level: "senior",
    section: "Transaction & isolation",
    topics: ["write-skew", "snapshot-isolation"],
    question: "Write skew là gì? Vì sao snapshot isolation không ngăn được nó?",
    answer: "Hai transaction cùng đọc một tập dữ liệu chồng lấn, mỗi bên kiểm tra một điều kiện thấy vẫn thỏa, rồi ghi vào những hàng khác nhau. Kết quả chung phá vỡ điều kiện đó. Snapshot isolation chỉ phát hiện xung đột khi hai bên ghi cùng một hàng, nên không bắt được trường hợp này.",
    explanation: [
      "Ví dụ kinh điển: quy tắc 'luôn có ít nhất 1 bác sĩ trực'. Hai bác sĩ cùng xin nghỉ. Mỗi transaction đếm thấy còn 2 người trực, mỗi bên cập nhật bản ghi của chính mình thành off. Không ghi trùng hàng nên cả hai commit, và không còn ai trực.",
      "Cách xử lý: (1) dùng Serializable. (2) Khóa rõ ràng tập dữ liệu dùng để kiểm tra, ví dụ SELECT ... FOR UPDATE các hàng bác sĩ trong ca. (3) Vật chất hóa xung đột: tạo một hàng đại diện cho ca trực và khóa hàng đó. (4) Đẩy ràng buộc vào DB bằng constraint, ví dụ exclusion constraint cho khoảng thời gian không chồng nhau.",
      "Write skew rất khó phát hiện bằng test thông thường vì cần đúng thời điểm đồng thời. Hãy xác định mọi quy tắc nghiệp vụ dạng 'kiểm tra một tập rồi ghi' và chọn rõ cơ chế bảo vệ cho từng quy tắc.",
    ],
    example: String.raw`-- Không cho booking chồng giờ trên cùng phòng (PostgreSQL)
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD CONSTRAINT no_overlap
  EXCLUDE USING gist (room_id WITH =, tstzrange(starts_at, ends_at) WITH &&);`,
    followUps: [
      {
        question: "Vì sao SELECT FOR UPDATE các hàng bác sĩ trực ngăn được write skew?",
        answer: "Cả hai transaction phải khóa cùng tập hàng dùng để kiểm tra điều kiện, nên transaction thứ hai phải chờ transaction đầu commit, rồi đọc lại thấy chỉ còn 1 người trực. Xung đột trở thành xung đột ghi và DB xử lý được.",
      },
      {
        question: "Vật chất hóa xung đột (materializing conflicts) là gì?",
        answer: "Khi điều kiện kiểm tra một tập có thể rỗng (chưa có booking nào trong khung giờ), tạo sẵn một hàng đại diện cho tài nguyên (mỗi phòng mỗi khung giờ một hàng) để có thứ mà khóa. Hiệu quả nhưng làm dữ liệu phức tạp hơn, nên là phương án cuối.",
      },
      {
        question: "Exclusion constraint của PostgreSQL hoạt động thế nào?",
        answer: "Nó đảm bảo không có hai hàng nào thỏa một toán tử với nhau (ví dụ khoảng thời gian chồng nhau && trên cùng room_id), dựa trên index GiST. DB tự xử lý đồng thời, nên đây là cách gọn và đúng nhất cho bài toán đặt chỗ không chồng lấn.",
      },
    ],
  },
  {
    id: "sql-senior-34",
    level: "senior",
    section: "Transaction & isolation",
    topics: ["innodb", "gap-lock", "next-key-lock", "mysql"],
    question: "Trong MySQL InnoDB ở mức Repeatable Read, gap lock và next-key lock là gì? Vì sao chúng gây deadlock và chặn INSERT một cách khó hiểu, và khác PostgreSQL ở điểm nào?",
    answer: "InnoDB chống phantom ở Repeatable Read bằng cách khóa cả khoảng trống giữa các giá trị index (gap lock), và next-key lock là khóa trên bản ghi kèm khoảng trống phía trước nó. Câu SELECT ... FOR UPDATE, UPDATE hay DELETE theo khoảng (hoặc theo giá trị không tồn tại) khóa cả những khoảng chưa có dữ liệu, nên INSERT vào khoảng đó của transaction khác bị chặn, và hai transaction cùng khóa khoảng rồi cùng chèn dễ deadlock. PostgreSQL không dùng gap lock: snapshot isolation tránh phantom khi đọc, và Serializable dùng predicate lock không chặn.",
    explanation: [
      "Ví dụ: index trên order_no có các giá trị 10 và 20. T1 chạy SELECT ... WHERE order_no = 15 FOR UPDATE (không có hàng nào), InnoDB khóa khoảng (10, 20). T2 INSERT order_no = 12 bị chặn dù không liên quan gì tới T1 về mặt nghiệp vụ. Nếu cả T1 và T2 đều khóa khoảng đó rồi cùng INSERT, cả hai chờ nhau và deadlock.",
      "Mẫu 'kiểm tra tồn tại bằng FOR UPDATE rồi INSERT nếu chưa có' là nguồn deadlock kinh điển trên MySQL dưới tải đồng thời. Cách tốt hơn là dựa vào unique constraint và INSERT ... ON DUPLICATE KEY UPDATE, hay INSERT IGNORE rồi kiểm tra kết quả.",
      "Phạm vi khóa phụ thuộc index được dùng: điều kiện không có index phù hợp khiến InnoDB quét và khóa rất nhiều hàng (gần như cả bảng). Đây là một lý do nữa để mọi câu UPDATE hay DELETE có điều kiện dùng index.",
      "Nhiều hệ thống MySQL chuyển sang Read Committed để giảm gap lock (khi đó gap lock chủ yếu chỉ dùng cho kiểm tra FK và unique). Cần binlog_format=ROW để replication an toàn, và chấp nhận non-repeatable read.",
    ],
    followUps: [
      {
        question: "Làm sao xem khóa đang được giữ trong InnoDB?",
        answer: "Truy vấn performance_schema.data_locks và data_lock_waits (MySQL 8), hoặc SHOW ENGINE INNODB STATUS để xem deadlock gần nhất kèm các khóa liên quan, gồm loại khóa (record, gap, next-key, insert intention).",
      },
      {
        question: "Insert intention lock là gì?",
        answer: "Là một loại gap lock đặc biệt mà INSERT lấy trước khi chèn vào một khoảng. Nhiều insert intention lock trên cùng khoảng không chặn nhau nếu chèn khác vị trí, nhưng chúng bị chặn bởi gap lock hay next-key lock của transaction khác trên khoảng đó.",
      },
      {
        question: "Vì sao đổi sang Read Committed trên MySQL cần binlog dạng ROW?",
        answer: "Với binlog dạng STATEMENT, replica chạy lại câu lệnh và có thể cho kết quả khác do không có gap lock để đảm bảo cùng thứ tự. Dạng ROW ghi lại chính các hàng đã thay đổi nên replica cho kết quả giống hệt.",
      },
    ],
  },
  {
    id: "sql-senior-08",
    level: "senior",
    section: "Transaction & isolation",
    topics: ["locking", "contention", "hot-row"],
    question: "Làm sao giảm contention ở một hàng counter nóng (lượt xem, tồn kho flash sale)?",
    answer: "Tránh cho mọi request cùng UPDATE một hàng. Có thể chia counter thành N shard rồi cộng khi đọc, gom các lần tăng trong bộ nhớ hoặc Redis rồi flush theo batch, hoặc ghi sự kiện append-only và tổng hợp bất đồng bộ.",
    explanation: [
      "Mỗi UPDATE trên một hàng phải chờ lock của transaction trước, nên throughput bị chặn ở 1 / (thời gian giữ lock). Với vài nghìn request mỗi giây, hàng đợi lock dài ra, latency tăng vọt, và connection pool cạn.",
      "Sharded counter: tạo N hàng (counter_id, shard), mỗi lần tăng chọn ngẫu nhiên một shard, khi đọc thì SUM. Contention giảm khoảng N lần. Với tồn kho cần chính xác tuyệt đối, có thể chia trước hạn mức cho từng shard, hoặc giữ chỗ bằng Redis DECR và đối soát lại với DB.",
      "Hãy đặt câu hỏi về yêu cầu: lượt xem có cần chính xác theo thời gian thực không? Nếu chấp nhận trễ vài giây, gom batch trong bộ nhớ rồi UPDATE ... SET views = views + 1234 mỗi 5 giây sẽ giảm tải ghi hàng trăm lần.",
    ],
    followUps: [
      {
        question: "Dùng Redis INCR cho counter rồi đồng bộ về DB có rủi ro gì?",
        answer: "Redis có thể mất dữ liệu khi failover (replication bất đồng bộ), nên counter có thể lệch. Chấp nhận được với lượt xem. Với tồn kho thì cần đối soát với DB và quy trình xử lý khi bán vượt.",
      },
      {
        question: "Chia trước hạn mức tồn kho cho nhiều shard hoạt động thế nào?",
        answer: "100 sản phẩm chia cho 10 shard, mỗi shard 10. Request chọn ngẫu nhiên một shard còn hàng để trừ. Khi một shard hết, thử shard khác hoặc cân bằng lại. Giảm tranh chấp nhưng phức tạp hơn khi gần hết hàng.",
      },
      {
        question: "Làm sao phát hiện có hot row trong DB?",
        answer: "Theo dõi lock wait (pg_stat_activity với wait_event Lock:tuple, pg_locks), log các câu lệnh chờ khóa lâu (log_lock_waits), và tìm các câu UPDATE có latency cao bất thường trên cùng một khóa chính.",
      },
    ],
  },

  // ---------- 5. Schema & toàn vẹn dữ liệu ----------
  {
    id: "sql-middle-11",
    level: "middle",
    section: "Schema & toàn vẹn dữ liệu",
    topics: ["denormalization", "schema-design"],
    question: "Normalization (1NF, 2NF, 3NF) giải quyết vấn đề gì, và khi nào denormalization là hợp lý? Làm sao giữ bản sao dữ liệu nhất quán khi đã denormalize?",
    answer: "Khi đã đo được JOIN hoặc tính toán lặp lại là bottleneck trên đường đọc nóng, khi chấp nhận được độ trễ đồng bộ, và có một nguồn sự thật rõ ràng cùng cơ chế giữ bản sao nhất quán.",
    explanation: [
      "Normalization loại bỏ dữ liệu lặp để mỗi sự thật chỉ được lưu ở một chỗ, tránh update anomaly (sửa một chỗ quên chỗ khác), insert anomaly và delete anomaly. 1NF: mỗi ô một giá trị nguyên tử, không có nhóm lặp (phone1, phone2, phone3). 2NF: cột không phải khóa phụ thuộc toàn bộ khóa ghép. 3NF: cột không phải khóa không phụ thuộc vào cột không phải khóa khác (không lưu city_name cạnh city_id).",
      "Dữ liệu mang tính lịch sử như giá tại thời điểm mua hay địa chỉ giao hàng của một đơn cụ thể nên được sao chép vào đơn. Đó là snapshot của sự kiện, không phải dư thừa.",
      "Denormalization hợp lý khi đã đo được JOIN hay tính toán lặp lại là bottleneck trên đường đọc nóng, khi chấp nhận được độ trễ đồng bộ, và có một nguồn sự thật rõ ràng cùng cơ chế giữ bản sao nhất quán. Các dạng phổ biến: comment_count trên bảng posts, bảng tổng hợp theo ngày cho dashboard, materialized view, read model riêng.",
      "Trước khi denormalize, hãy thử index phù hợp, covering index, hay cache ở tầng application. Những cách này thường đạt mục tiêu mà không phải hy sinh tính toàn vẹn.",
    ],
    followUps: [
      {
        question: "Có những cách nào giữ một cột denormalize (như comment_count) nhất quán?",
        answer: "Cập nhật trong cùng transaction với thao tác gốc (đơn giản, nhưng tạo hot row khi ghi nhiều), trigger trong DB (không thể quên nhưng ẩn logic), hay event bất đồng bộ (không làm chậm thao tác chính nhưng có độ trễ). Kèm job đối soát định kỳ để sửa lệch.",
      },
      {
        question: "Ví dụ cụ thể về update anomaly là gì?",
        answer: "Bảng orders lưu cả customer_email. Khách đổi email thì phải sửa mọi đơn hàng, sót một đơn là dữ liệu mâu thuẫn và không biết email nào đúng. Tách bảng customers và tham chiếu bằng customer_id thì chỉ có một nguồn sự thật.",
      },
      {
        question: "Hệ thống phân tích (OLAP) có nên normalize như OLTP không?",
        answer: "Thường không. Kho dữ liệu dùng mô hình star schema hay bảng rộng phi chuẩn hóa để truy vấn tổng hợp nhanh, vì dữ liệu chủ yếu được đọc và nạp theo lô, ít cập nhật từng hàng nên anomaly không phải vấn đề chính.",
      },
    ],
  },
  {
    id: "sql-middle-19",
    level: "middle",
    section: "Schema & toàn vẹn dữ liệu",
    topics: ["constraints", "foreign-key", "integrity"],
    question: "Vì sao vẫn cần foreign key và constraint trong DB dù application đã validate?",
    answer: "Vì application không phải đường ghi duy nhất: còn script migration, job nền, admin tool, service khác, và các race condition giữa hai request. Constraint trong DB là lớp bảo vệ cuối cùng, được kiểm tra nguyên tử cùng lúc ghi.",
    explanation: [
      "Validate ở application kiểu 'kiểm tra user tồn tại rồi chèn order' vẫn có khoảng hở giữa hai bước: user có thể bị xóa ngay sau khi kiểm tra. FK được DB kiểm tra trong cùng transaction với lock phù hợp nên không có khoảng hở này. UNIQUE cũng vậy, đó là cách duy nhất đảm bảo email không trùng khi có đồng thời.",
      "Chi phí của FK: mỗi lần ghi vào bảng con phải tra bảng cha, và xóa hàng ở bảng cha phải kiểm tra bảng con. Phải tạo index cho cột FK ở bảng con, nếu không mỗi lần DELETE bảng cha sẽ quét cả bảng con. Đây là nguyên nhân phổ biến gây chậm và gây lock.",
      "Với hệ thống đã shard hoặc microservice, FK xuyên DB là không thể. Khi đó cần đối soát định kỳ và thiết kế để chịu được tham chiếu mồ côi. Nhưng trong một DB, hãy mặc định dùng constraint.",
    ],
    followUps: [
      {
        question: "ON DELETE CASCADE có nên dùng không?",
        answer: "Tiện cho dữ liệu con thuần túy phụ thuộc cha (order_items theo orders), nhưng nguy hiểm khi xóa một hàng cha vô tình kéo theo xóa hàng triệu hàng con và giữ khóa lâu. Với dữ liệu quan trọng nên dùng RESTRICT và xóa có chủ đích.",
      },
      {
        question: "Vì sao phải tạo index cho cột FK ở bảng con?",
        answer: "Khi xóa hay cập nhật khóa của hàng cha, DB phải kiểm tra bảng con có tham chiếu không. Không có index thì quét cả bảng con mỗi lần, vừa chậm vừa giữ khóa lâu, dễ gây tranh chấp. PostgreSQL không tự tạo index cho FK.",
      },
      {
        question: "Deferrable constraint dùng khi nào?",
        answer: "Khi cần tạm thời vi phạm ràng buộc trong transaction và chỉ kiểm tra lúc commit, ví dụ hoán đổi giá trị unique giữa hai hàng, hay chèn hai bảng tham chiếu vòng lẫn nhau. Khai báo DEFERRABLE INITIALLY DEFERRED.",
      },
    ],
  },
  {
    id: "sql-middle-36",
    level: "middle",
    section: "Schema & toàn vẹn dữ liệu",
    topics: ["primary-key", "uuid", "schema-design"],
    question: "Chọn primary key thế nào: auto-increment bigint, UUID v4, hay UUID v7?",
    answer: "bigint auto-increment nhỏ gọn, chèn tuần tự nên thân thiện với B-tree, nhưng lộ số lượng bản ghi và khó sinh ở nhiều nơi. UUID v4 sinh ở đâu cũng được nhưng ngẫu nhiên, gây page split và index phình to. UUID v7 (có tiền tố thời gian) kết hợp được hai ưu điểm.",
    explanation: [
      "Khóa ngẫu nhiên làm mỗi INSERT rơi vào một trang bất kỳ trong index. Tập trang 'nóng' là toàn bộ index, không vừa cache, nên số lần ghi đĩa tăng nhiều. Khóa tăng dần chỉ chèn vào trang cuối.",
      "UUID v7 và ULID đặt timestamp ở đầu nên gần như tăng dần theo thời gian. Application có thể sinh id trước khi ghi, hữu ích cho idempotency và cho việc tạo nhiều bản ghi liên quan trong một lần. Id cũng an toàn hơn khi lộ ra URL, nhưng vẫn để lộ thời điểm tạo.",
      "Natural key như email hay mã số thuế ít khi là lựa chọn tốt cho PK vì có thể thay đổi, và kéo theo phải cập nhật mọi FK. Thay vào đó, đặt UNIQUE constraint trên natural key và dùng surrogate key làm PK.",
    ],
    followUps: [
      {
        question: "UUID v7 có điểm yếu gì?",
        answer: "Để lộ thời điểm tạo bản ghi (có thể là thông tin nhạy cảm), vẫn tốn 16 byte so với 8 byte của bigint nên index lớn hơn, và nếu nhiều máy sinh cùng lúc thì thứ tự chỉ gần đúng theo thời gian. Lưu bằng kiểu uuid gốc, không lưu dạng chuỗi 36 ký tự.",
      },
      {
        question: "Lộ id tự tăng ra URL có rủi ro gì?",
        answer: "Đối thủ đoán được số lượng đơn hàng hay người dùng theo thời gian, và kẻ tấn công dễ duyệt các id để dò lỗi IDOR. Không phải lỗ hổng tự thân, nhưng nên kết hợp với id công khai khó đoán khi cần.",
      },
      {
        question: "Snowflake ID là gì?",
        answer: "Id 64 bit gồm timestamp, id máy và số thứ tự trong mili giây, sinh phân tán không cần phối hợp, tăng dần theo thời gian và vừa kiểu bigint. Cần quản lý id máy không trùng và xử lý khi đồng hồ chạy lùi.",
      },
    ],
  },
  {
    id: "sql-middle-37",
    level: "middle",
    section: "Schema & toàn vẹn dữ liệu",
    topics: ["data-types", "money", "timestamp"],
    question: "Nên lưu tiền và thời gian bằng kiểu dữ liệu nào?",
    answer: "Tiền: dùng NUMERIC/DECIMAL hoặc số nguyên theo đơn vị nhỏ nhất (đồng, cent), không dùng FLOAT/DOUBLE. Thời gian: dùng timestamp có múi giờ (timestamptz) lưu theo UTC, chỉ chuyển sang giờ địa phương khi hiển thị.",
    explanation: [
      "Số thực nhị phân không biểu diễn chính xác được 0,1. Cộng dồn hàng triệu giao dịch sẽ lệch vài đồng, và sai số đối soát kế toán là không chấp nhận được. Nên lưu kèm mã tiền tệ, và xác định rõ quy tắc làm tròn ở đâu, khi nào.",
      "timestamp without time zone không biết nó thuộc múi giờ nào. Server đổi TZ hay người dùng ở múi giờ khác là dữ liệu bị hiểu sai. timestamptz lưu một thời điểm tuyệt đối. Với lịch hẹn tương lai theo giờ địa phương (họp 9h sáng giờ Hà Nội) thì nên lưu thêm tên múi giờ vì quy tắc múi giờ có thể thay đổi.",
      "Các lựa chọn kiểu dữ liệu khác: dùng kiểu date cho ngày không có giờ (ngày sinh), varchar có giới hạn hợp lý hoặc text kèm CHECK, và tránh lưu số dưới dạng chuỗi.",
    ],
    followUps: [
      {
        question: "Làm tròn tiền nên theo quy tắc nào?",
        answer: "Xác định rõ ở bước nào làm tròn (từng dòng hay tổng), quy tắc làm tròn (half-up, half-even của ngân hàng), và đơn vị nhỏ nhất của từng loại tiền (VND không có phần lẻ, JPY cũng vậy, một số tiền có 3 chữ số thập phân). Ghi lại quy tắc trong code và test.",
      },
      {
        question: "Lưu lịch hẹn định kỳ theo giờ địa phương thế nào?",
        answer: "Lưu giờ địa phương kèm tên múi giờ IANA (Asia/Ho_Chi_Minh), rồi tính ra thời điểm UTC khi cần. Không lưu sẵn offset cố định, vì quy tắc giờ mùa hè và múi giờ có thể thay đổi bởi chính phủ.",
      },
      {
        question: "varchar(255) có ý nghĩa gì đặc biệt trong PostgreSQL không?",
        answer: "Không. Trong PostgreSQL, text và varchar có hiệu năng như nhau. Giới hạn độ dài chỉ là ràng buộc. Nên đặt giới hạn theo nghiệp vụ hay dùng CHECK, thay vì chọn 255 theo thói quen từ MySQL cũ.",
      },
    ],
  },
  {
    id: "sql-middle-38",
    level: "middle",
    section: "Schema & toàn vẹn dữ liệu",
    topics: ["soft-delete", "schema-design"],
    question: "Soft delete (cột deleted_at) có những trade-off gì?",
    answer: "Ưu điểm: khôi phục được và giữ lịch sử. Nhược điểm: mọi query phải nhớ lọc deleted_at IS NULL, unique constraint phải thành partial, bảng phình to, và dữ liệu cá nhân thật ra chưa bị xóa (vấn đề tuân thủ như GDPR).",
    explanation: [
      "Rủi ro lớn nhất là quên điều kiện lọc ở một query nào đó và dữ liệu đã xóa xuất hiện lại. Có thể giảm rủi ro bằng view chỉ chứa bản ghi còn hiệu lực, default scope của ORM, hoặc row-level security, nhưng không loại bỏ hoàn toàn được.",
      "Ràng buộc: UNIQUE (email) sẽ chặn đăng ký lại bằng email của tài khoản đã xóa. Phải dùng CREATE UNIQUE INDEX ... WHERE deleted_at IS NULL. FK vẫn trỏ được tới bản ghi đã xóa mềm, nên cần quyết định nghiệp vụ cho trường hợp này.",
      "Phương án thay thế: xóa thật và chuyển bản ghi sang bảng archive hoặc audit log (bằng trigger hay CDC). Bảng chính gọn và query đơn giản, mà lịch sử vẫn còn. Cần có chính sách purge cho dữ liệu cá nhân theo yêu cầu pháp lý.",
    ],
    followUps: [
      {
        question: "Làm sao giảm rủi ro quên lọc deleted_at?",
        answer: "Dùng view chỉ chứa bản ghi còn hiệu lực, default scope hay global filter của ORM, hoặc row-level security. Không loại bỏ được hoàn toàn rủi ro, nên test các truy vấn quan trọng với dữ liệu đã xóa mềm.",
      },
      {
        question: "Phương án thay thế soft delete là gì?",
        answer: "Xóa thật và chuyển bản ghi sang bảng archive hay audit log (bằng trigger hay CDC). Bảng chính gọn, truy vấn đơn giản, lịch sử vẫn còn để khôi phục hay kiểm toán.",
      },
      {
        question: "Soft delete ảnh hưởng gì tới tuân thủ quyền riêng tư?",
        answer: "Dữ liệu cá nhân vẫn nằm trong DB, nên không đáp ứng yêu cầu xóa theo GDPR hay quy định tương tự. Cần chính sách purge thật sau một thời gian, và xử lý cả bản sao trong backup, log, kho phân tích.",
      },
    ],
  },
  {
    id: "sql-middle-42",
    level: "middle",
    section: "Schema & toàn vẹn dữ liệu",
    topics: ["hierarchical-data", "tree", "closure-table", "materialized-path"],
    question: "Lưu dữ liệu dạng cây (danh mục nhiều cấp, sơ đồ tổ chức, bình luận lồng nhau) trong SQL thế nào? So sánh adjacency list, materialized path, closure table và nested set.",
    answer: "Adjacency list (cột parent_id) đơn giản, sửa cây dễ, đọc cây con cần CTE đệ quy. Materialized path (lưu đường dẫn như '/1/4/9/') đọc cây con bằng điều kiện tiền tố rất nhanh, nhưng di chuyển nhánh phải cập nhật mọi nút con. Closure table lưu mọi cặp tổ tiên và con cháu kèm độ sâu, truy vấn mọi chiều nhanh và linh hoạt, nhưng tốn dung lượng và ghi phức tạp hơn. Nested set (left, right) đọc nhanh nhưng chèn hay di chuyển phải đánh số lại nửa cây, hiếm khi đáng dùng với dữ liệu hay thay đổi.",
    explanation: [
      "Chọn theo mẫu truy cập: nếu chủ yếu lấy con trực tiếp và cây nông, adjacency list cùng CTE đệ quy là đủ và đơn giản nhất. PostgreSQL có kiểu ltree cho materialized path với index GiST và toán tử tổ tiên, con cháu sẵn có.",
      "Closure table hợp khi cần trả lời nhanh cả 'mọi con cháu của X' lẫn 'mọi tổ tiên của Y' (breadcrumb, kế thừa quyền theo thư mục), và cây có kích thước vừa phải. Mỗi lần thêm nút, chèn các cặp với mọi tổ tiên của nút cha. Di chuyển nhánh thì xóa và chèn lại các cặp liên quan.",
      "Dù chọn cách nào, cần ràng buộc chống chu trình (một nút không thể là tổ tiên của chính nó) và giới hạn độ sâu. Dữ liệu dạng đồ thị tổng quát (một nút nhiều cha, quan hệ mạng xã hội) thì cân nhắc graph database hay mô hình quan hệ khác.",
    ],
    example: String.raw`-- Adjacency list + CTE đệ quy: mọi danh mục con của 4
WITH RECURSIVE sub AS (
  SELECT id, parent_id, name, 1 AS depth FROM categories WHERE id = 4
  UNION ALL
  SELECT c.id, c.parent_id, c.name, s.depth + 1
  FROM categories c JOIN sub s ON c.parent_id = s.id
  WHERE s.depth < 10
)
SELECT * FROM sub;

-- Materialized path với ltree
SELECT * FROM categories WHERE path <@ 'electronics.audio';`,
    followUps: [
      {
        question: "Bình luận lồng nhau kiểu Reddit nên lưu thế nào?",
        answer: "Thường dùng adjacency list kèm materialized path hay một khóa sắp xếp theo đường dẫn, để lấy cả luồng bình luận của một bài theo đúng thứ tự cây chỉ bằng một truy vấn có ORDER BY path, và giới hạn độ sâu hiển thị.",
      },
      {
        question: "Vì sao nested set ít được dùng trong hệ thống hiện đại?",
        answer: "Mỗi lần chèn hay di chuyển nút phải cập nhật giá trị left, right của rất nhiều hàng, gây khóa và tranh chấp khi ghi đồng thời. Chỉ hợp với cây gần như tĩnh và đọc rất nhiều.",
      },
      {
        question: "Kế thừa quyền theo thư mục cha nên tính lúc đọc hay lúc ghi?",
        answer: "Tính lúc đọc bằng CTE hay closure table thì luôn đúng nhưng tốn chi phí mỗi lần kiểm tra quyền. Vật chất hóa quyền hiệu lực lúc ghi giúp đọc nhanh nhưng phải cập nhật lại khi cây hay quyền thay đổi. Chọn theo tỉ lệ đọc và ghi.",
      },
    ],
  },
  {
    id: "sql-middle-43",
    level: "middle",
    section: "Schema & toàn vẹn dữ liệu",
    topics: ["jsonb", "schema-design", "semi-structured"],
    question: "Khi nào nên dùng cột JSONB thay vì các cột và bảng quan hệ? Những bẫy nào thường gặp khi lạm dụng JSON trong database quan hệ?",
    answer: "JSONB phù hợp với dữ liệu thực sự không có cấu trúc cố định hay thay đổi theo từng bản ghi: thuộc tính tùy biến theo loại sản phẩm, payload gốc từ bên thứ ba cần lưu lại, cấu hình, metadata ít khi truy vấn. Không nên dùng cho dữ liệu cốt lõi được lọc, join, ràng buộc thường xuyên. Bẫy: mất ràng buộc toàn vẹn (kiểu, NOT NULL, FK), thống kê kém nên planner ước lượng sai, cập nhật một khóa phải ghi lại cả document, và schema thực tế ẩn trong code thay vì trong DB.",
    explanation: [
      "Cách cân bằng phổ biến: các field quan trọng là cột thật (id, status, price, created_at, các FK), còn phần linh hoạt nằm trong JSONB. Khi một khóa trong JSON trở nên quan trọng (được lọc thường xuyên), tách nó thành cột thật hay generated column có index.",
      "Planner không có thống kê chi tiết cho giá trị bên trong JSONB, nên điều kiện như data->>'country' = 'VN' thường được ước lượng theo giả định mặc định, dễ dẫn tới plan tệ khi join. Expression index trên khóa đó cũng giúp thu thập thống kê cho biểu thức.",
      "Có thể thêm ràng buộc với CHECK (jsonb_typeof(data->'price') = 'number') hay validate bằng JSON Schema ở application. Document JSONB lớn (vượt khoảng 2KB) được TOAST và nén, nên đọc hay sửa một khóa nhỏ vẫn phải xử lý cả document.",
    ],
    followUps: [
      {
        question: "JSON và JSONB trong PostgreSQL khác nhau thế nào?",
        answer: "JSON lưu nguyên văn bản (giữ khoảng trắng, thứ tự khóa, khóa trùng), phải parse lại mỗi lần truy vấn. JSONB lưu dạng nhị phân đã parse, bỏ khóa trùng, truy vấn nhanh hơn và hỗ trợ index GIN. Gần như luôn chọn JSONB, trừ khi cần giữ nguyên văn bản gốc.",
      },
      {
        question: "Mô hình EAV (entity-attribute-value) so với JSONB thế nào?",
        answer: "EAV lưu mỗi thuộc tính là một hàng (entity_id, attribute, value), linh hoạt nhưng truy vấn rất phức tạp (nhiều self-join) và mất kiểu dữ liệu. JSONB thường là lựa chọn tốt hơn cho thuộc tính động trong PostgreSQL hiện đại.",
      },
      {
        question: "Cập nhật một khóa trong JSONB có tốn kém không?",
        answer: "Có: jsonb_set tạo document mới và cả hàng được ghi lại thành phiên bản mới (MVCC), kèm TOAST nếu document lớn. Cập nhật thường xuyên một khóa nhỏ trong document lớn là dấu hiệu nên tách khóa đó ra thành cột riêng.",
      },
    ],
  },

  // ---------- 6. Vận hành & scale ----------
  {
    id: "sql-middle-39",
    level: "middle",
    section: "Vận hành & scale",
    topics: ["connection-pool", "performance"],
    question: "Vì sao cần connection pool, và chọn kích thước pool thế nào?",
    answer: "Mở kết nối DB tốn kém (TCP, TLS, xác thực, và trong PostgreSQL là cả một process mới), nên pool tái sử dụng kết nối. Pool nên nhỏ, cỡ vài lần số core của DB server, chứ không phải bằng số request đồng thời.",
    explanation: [
      "Một DB 8 core chỉ thực sự chạy song song được khoảng 8 query CPU-bound. 500 kết nối cùng chạy chỉ làm tăng context switch, tranh chấp lock, và tốn bộ nhớ cho mỗi kết nối (PostgreSQL vài MB mỗi backend). Throughput giảm trong khi latency tăng.",
      "Công thức khởi điểm hay dùng: connections ≈ (core × 2) + số ổ đĩa, rồi điều chỉnh bằng load test. Quan trọng hơn là tổng kết nối từ mọi instance: 20 pod × pool 50 = 1000 kết nối. Khi scale application phải tính lại, hoặc đặt PgBouncer ở giữa.",
      "Đặt connection timeout ngắn khi lấy kết nối từ pool, để request lỗi nhanh thay vì chờ mãi. Theo dõi số kết nối đang dùng, thời gian chờ lấy kết nối, và các session 'idle in transaction'.",
    ],
    followUps: [
      {
        question: "PgBouncer ở chế độ session và transaction khác nhau thế nào?",
        answer: "Session pooling giữ kết nối server cho client suốt phiên, không giảm số kết nối thật nhiều. Transaction pooling chỉ gán kết nối server trong một transaction, nên hàng nghìn client dùng chung vài chục kết nối, nhưng không dùng được tính năng gắn với phiên (SET, advisory lock theo phiên, LISTEN).",
      },
      {
        question: "Vì sao session 'idle in transaction' nguy hiểm?",
        answer: "Nó giữ kết nối và khóa đã lấy, giữ snapshot cũ ngăn VACUUM dọn dẹp, và thường là dấu hiệu code mở transaction rồi làm việc khác (gọi API). Đặt idle_in_transaction_session_timeout để tự cắt.",
      },
      {
        question: "Connection pool ở application và PgBouncer có dùng cùng nhau được không?",
        answer: "Có và phổ biến: pool trong app giảm chi phí mở kết nối tới PgBouncer, PgBouncer gom kết nối từ nhiều instance thành ít kết nối tới DB. Cần tính kích thước cả hai tầng và timeout cho nhất quán.",
      },
    ],
  },
  {
    id: "sql-middle-15",
    level: "middle",
    section: "Vận hành & scale",
    topics: ["partitioning", "query-planning"],
    question: "Partitioning có tự động làm mọi query nhanh hơn không?",
    answer: "Không. Partitioning chỉ giúp khi query lọc theo partition key để engine bỏ qua các partition không liên quan (partition pruning), hoặc khi cần xóa và lưu trữ theo khối. Query không lọc theo key phải quét mọi partition và có thể còn chậm hơn.",
    explanation: [
      "Với partition theo tháng, WHERE created_at >= '2026-11-01' chỉ đọc 1 partition. Nhưng WHERE customer_id = 42 phải tra index trên cả 36 partition, và planner tốn thêm thời gian lập plan khi có hàng nghìn partition.",
      "Ràng buộc kỹ thuật: PK và UNIQUE phải chứa partition key. Không có index toàn cục ở PostgreSQL. Cập nhật làm đổi partition key nghĩa là di chuyển hàng giữa các partition, rất tốn kém.",
      "Hãy cân nhắc partitioning khi bảng lên tới hàng trăm GB, có mẫu truy vấn rõ ràng theo một trục (thường là thời gian hoặc tenant), hoặc có nhu cầu xóa dữ liệu cũ theo khối. Một bảng 10 triệu hàng có index tốt thường chưa cần.",
    ],
    followUps: [
      {
        question: "Partition pruning hoạt động lúc lập plan hay lúc chạy?",
        answer: "Cả hai: với hằng số trong điều kiện, planner loại partition ngay lúc lập plan. Với tham số hay giá trị từ subquery, PostgreSQL 11 trở lên có thể loại partition lúc chạy. Kiểm tra trong EXPLAIN xem có bao nhiêu partition thực sự được quét.",
      },
      {
        question: "Vì sao PK của bảng partition phải chứa partition key?",
        answer: "Không có index toàn cục xuyên partition, nên DB chỉ đảm bảo được tính duy nhất trong từng partition. Đưa partition key vào PK để tính duy nhất trong partition cũng là duy nhất toàn bảng.",
      },
      {
        question: "Partition theo hash dùng khi nào?",
        answer: "Khi muốn chia đều dữ liệu và tải ghi theo một khóa không có trục thời gian (customer_id), giúp VACUUM và index của từng phần nhỏ hơn. Nhưng không giúp retention theo thời gian và truy vấn không lọc theo khóa vẫn phải quét mọi partition.",
      },
    ],
  },
  {
    id: "sql-senior-04",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["replication", "consistency", "read-your-writes"],
    question: "Read replica gây ra lỗi sản phẩm phổ biến nào, và xử lý thế nào?",
    answer: "Lỗi phổ biến nhất là replication lag phá vỡ read-your-writes: người dùng vừa lưu xong, trang tải lại đọc từ replica nên không thấy thay đổi. Ngoài ra còn kiểm tra điều kiện trên dữ liệu cũ, và lag tăng vọt khi primary ghi nặng.",
    explanation: [
      "Các chiến lược: (1) đọc từ primary trong một khoảng ngắn sau khi người dùng ghi (session stickiness). (2) Ghi lại LSN hoặc GTID của lần ghi, chỉ đọc từ replica đã bắt kịp LSN đó. (3) Đường đọc quan trọng như thanh toán, quyền truy cập, kiểm tra tồn kho luôn đọc từ primary.",
      "Không bao giờ dùng dữ liệu đọc từ replica để ra quyết định ghi, kiểu 'đọc số dư từ replica rồi trừ tiền trên primary'. Logic kiểm tra rồi ghi phải chạy trên primary trong cùng transaction.",
      "Theo dõi lag bằng giây và bằng byte, kèm cảnh báo. Load balancer nên loại replica khỏi pool khi lag vượt ngưỡng. Query dài trên replica còn có thể bị hủy do xung đột với replay (hot_standby_feedback có đánh đổi riêng).",
    ],
    followUps: [
      {
        question: "Đọc từ replica có đảm bảo monotonic reads không?",
        answer: "Không, nếu các lần đọc rơi vào các replica có độ trễ khác nhau, người dùng có thể thấy dữ liệu mới rồi lại thấy dữ liệu cũ hơn. Gắn người dùng với một replica cố định hay đọc theo LSN tối thiểu giúp tránh.",
      },
      {
        question: "hot_standby_feedback đánh đổi điều gì?",
        answer: "Bật lên giúp query dài trên replica không bị hủy do xung đột với việc replay, vì replica báo cho primary đừng dọn những tuple nó còn cần. Cái giá là bloat tăng trên primary nếu replica chạy query rất dài.",
      },
      {
        question: "Đo replication lag chính xác thế nào?",
        answer: "Trên PostgreSQL dùng pg_stat_replication (write_lag, flush_lag, replay_lag) ở primary, hoặc so sánh pg_last_xact_replay_timestamp với thời gian hiện tại trên replica (chỉ đúng khi có ghi liên tục). Một cách khác là ghi heartbeat định kỳ vào một bảng rồi đọc ở replica.",
      },
    ],
  },
  {
    id: "sql-senior-14",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["partitioning", "retention"],
    question: "Vì sao partitioning theo thời gian rất phù hợp với dữ liệu cần retention (log, event, metric)?",
    answer: "Vì xóa dữ liệu cũ trở thành DROP hoặc DETACH một partition, gần như tức thời và không tạo bloat. Với một bảng lớn, DELETE hàng trăm triệu hàng sẽ sinh WAL khổng lồ, lock lâu, và để lại bloat phải VACUUM.",
    explanation: [
      "Partition theo ngày hoặc tháng còn cho phép đặt partition cũ lên storage rẻ hơn, nén, hoặc chuyển sang kho lưu trữ, trong khi partition mới vẫn nằm trên đĩa nhanh. Query theo khoảng thời gian gần nhất được pruning tự động.",
      "Vận hành: phải tạo partition tương lai trước (pg_partman, cron job) và có partition DEFAULT hoặc cảnh báo để insert không thất bại khi sang tháng mới. Đây là lỗi production kinh điển vào đêm giao thừa.",
      "Chọn độ mịn phù hợp: quá nhỏ (theo giờ trong nhiều năm) sẽ có hàng chục nghìn partition, planning chậm. Quá lớn thì retention thô và partition hiện tại quá to. Thường nhắm cỡ vài GB tới vài chục GB mỗi partition.",
    ],
    example: String.raw`CREATE TABLE events (id bigint, created_at timestamptz NOT NULL, payload jsonb)
  PARTITION BY RANGE (created_at);
CREATE TABLE events_2026_11 PARTITION OF events
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
-- Retention
ALTER TABLE events DETACH PARTITION events_2025_11 CONCURRENTLY;
DROP TABLE events_2025_11;`,
    followUps: [
      {
        question: "Quên tạo partition cho tháng mới thì chuyện gì xảy ra?",
        answer: "INSERT vào khoảng chưa có partition sẽ lỗi (nếu không có DEFAULT partition). Đây là sự cố kinh điển vào đầu tháng hay đầu năm. Dùng pg_partman hay cron tạo trước vài partition tương lai và cảnh báo khi số partition dự phòng thấp.",
      },
      {
        question: "DEFAULT partition có nhược điểm gì?",
        answer: "Dữ liệu rơi vào đó không được pruning tốt, và khi tạo partition mới cho một khoảng, DB phải quét DEFAULT để chắc không có hàng nào thuộc khoảng đó (có thể chậm và khóa). Chỉ nên dùng làm lưới an toàn, kèm cảnh báo khi có dữ liệu.",
      },
      {
        question: "Kết hợp partition theo thời gian với nén hay lưu trữ lạnh thế nào?",
        answer: "Partition cũ có thể chuyển sang tablespace trên đĩa rẻ hơn, nén (với các extension như TimescaleDB), hoặc xuất ra Parquet trên object storage rồi DETACH, để dữ liệu nóng vẫn ở đĩa nhanh.",
      },
    ],
  },
  {
    id: "sql-senior-05",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["sharding", "shard-key"],
    question: "Tiêu chí chọn shard key là gì?",
    answer: "Shard key phải phân phối tải đều (cả dữ liệu lẫn traffic), khớp với mẫu truy vấn chính để phần lớn query chỉ chạm một shard, hiếm khi thay đổi, và giữ được các giao dịch cần nhất quán nằm cùng một shard.",
    explanation: [
      "Với SaaS, tenant_id thường là lựa chọn tốt: mọi query của một khách nằm gọn trong một shard, và transaction trong một tenant không phải xuyên shard. Rủi ro là tenant khổng lồ tạo hot shard. Có thể tách riêng tenant đó, hoặc dùng key ghép (tenant_id, user_id).",
      "Tránh key tăng đơn điệu như timestamp hay id tự tăng khi phân theo range, vì mọi lượt ghi mới dồn vào shard cuối. Hash phân phối đều nhưng mất khả năng quét theo khoảng. Đánh đổi giữa range và hash phụ thuộc vào mẫu truy vấn.",
      "Cái giá thật của sharding là query xuyên shard (scatter-gather), join hay transaction phân tán, unique toàn cục, và resharding về sau. Hãy chạy một bài tập: liệt kê 10 truy vấn quan trọng nhất và xem mỗi truy vấn chạm bao nhiêu shard. Sharding nên là phương án cuối, sau khi đã thử vertical scale, replica, cache và partitioning.",
    ],
    followUps: [
      {
        question: "Tạo id duy nhất toàn cục khi đã sharding thế nào?",
        answer: "UUID (v7 để giữ thứ tự), Snowflake ID, hay dải sequence riêng cho từng shard (shard 1 cấp số lẻ, shard 2 cấp số chẵn). Tránh một dịch vụ cấp id trung tâm trên đường ghi nóng.",
      },
      {
        question: "Resharding (tăng số shard) khó ở điểm nào?",
        answer: "Phải di chuyển dữ liệu trong khi hệ thống vẫn ghi: sao chép, đồng bộ phần thay đổi, chuyển định tuyến, xác minh, rồi xóa bản cũ. Dùng nhiều shard logic ánh xạ vào ít máy vật lý ngay từ đầu giúp việc mở rộng chỉ là di chuyển shard logic.",
      },
      {
        question: "Truy vấn không có shard key thì sao?",
        answer: "Phải gửi tới mọi shard rồi gộp kết quả (scatter-gather), latency bằng shard chậm nhất và tải nhân lên. Nếu truy vấn đó quan trọng, duy trì index phụ toàn cục (một bảng ánh xạ hay search index) để tìm ra shard trước.",
      },
    ],
  },
  {
    id: "sql-senior-33",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["scaling", "read-scaling", "capacity", "architecture"],
    question: "Database chính đang quá tải khi traffic tăng gấp 10 lần. Trình bày lộ trình mở rộng theo thứ tự từ rẻ tới đắt, và tiêu chí để chuyển sang bước tiếp theo.",
    answer: "(1) Đo và tối ưu truy vấn: index, sửa N+1, bỏ truy vấn thừa, thường giải quyết phần lớn vấn đề. (2) Connection pooling và giảm tranh chấp (transaction ngắn, hot row). (3) Scale up phần cứng. (4) Cache ở application cho dữ liệu đọc nhiều. (5) Read replica cho tải đọc chịu được độ trễ. (6) Tách tải phân tích sang kho riêng qua CDC. (7) Partitioning cho bảng rất lớn. (8) Tách database theo chức năng (mỗi service một DB). (9) Sharding. Mỗi bước tăng độ phức tạp, chỉ đi tiếp khi đo được bước trước đã cạn.",
    explanation: [
      "Bước đầu tiên luôn là hiểu tải: top truy vấn theo tổng thời gian (pg_stat_statements), tỉ lệ đọc và ghi, nút cổ chai là CPU, I/O, bộ nhớ, hay khóa. Rất thường gặp: 5 truy vấn chiếm 80% tải, và một index hay việc sửa một vòng lặp N+1 giảm tải nhiều lần.",
      "Scale up thường bị đánh giá thấp: máy chủ database hiện đại có hàng trăm core và vài TB RAM, nâng cấp chỉ mất vài phút downtime (hoặc failover sang replica đã nâng), không đòi hỏi thay đổi code. Nó mua được thời gian quý giá trong khi chuẩn bị các bước phức tạp hơn.",
      "Read replica và cache đều đưa vào nhất quán cuối cùng, nên phải xác định luồng nào chấp nhận được dữ liệu cũ. Tải ghi không giảm được bằng replica hay cache: khi tải ghi là nút cổ chai thì cần tối ưu ghi (batch, bớt index, ghi bất đồng bộ), tách DB theo chức năng, rồi mới tới sharding.",
      "Sharding là bước cuối vì cái giá rất lớn: truy vấn xuyên shard, mất transaction và ràng buộc toàn cục, resharding về sau. Các database phân tán (Citus, Vitess, CockroachDB, Spanner) giảm bớt công sức nhưng vẫn yêu cầu thiết kế dữ liệu theo shard key.",
    ],
    followUps: [
      {
        question: "Làm sao biết bottleneck là đọc hay ghi?",
        answer: "Xem tỉ lệ thời gian theo loại câu lệnh trong pg_stat_statements, lượng WAL sinh ra mỗi giây, I/O đọc so với ghi, và wait event (chờ khóa hay chờ I/O). Replica không giúp được nếu phần lớn thời gian nằm ở câu lệnh ghi hay chờ khóa.",
      },
      {
        question: "Cache trước database có thể làm hệ thống mong manh hơn thế nào?",
        answer: "Khi tỉ lệ cache hit cao, database được định cỡ cho tải còn lại sau cache. Nếu cache sập hay bị xóa (restart Redis, deploy làm đổi key), toàn bộ tải đổ xuống database và làm nó sập. Cần giới hạn tốc độ khi cache trống, làm ấm cache, và đảm bảo database chịu được một mức tải không có cache.",
      },
      {
        question: "Tách database theo chức năng trước sharding có lợi gì?",
        answer: "Mỗi database nhỏ hơn, chịu ít tải hơn và có thể scale độc lập, mà không phải giải bài toán truy vấn xuyên shard trong cùng một tập dữ liệu. Ranh giới theo chức năng thường trùng với ranh giới service, nên cũng hỗ trợ tách service.",
      },
    ],
  },
  {
    id: "sql-senior-06",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["migration", "expand-contract", "zero-downtime"],
    question: "Quy trình migration zero-downtime (expand-contract) khi đổi tên cột hoặc thêm cột bắt buộc là gì?",
    answer: "Chia thay đổi thành nhiều bước tương thích ngược: (1) Expand: thêm cột mới cho phép NULL. (2) Deploy code ghi cả hai cột. (3) Backfill dữ liệu cũ theo batch. (4) Chuyển code sang đọc cột mới. (5) Thêm ràng buộc NOT NULL theo cách an toàn. (6) Contract: dừng ghi và xóa cột cũ ở một release sau.",
    explanation: [
      "Lý do: khi rolling deploy, phiên bản code cũ và mới chạy song song, nên schema phải phục vụ được cả hai cùng lúc. Đổi tên cột trực tiếp sẽ làm code cũ lỗi ngay. Mỗi bước phải rollback được mà không mất dữ liệu.",
      "Backfill phải chia batch nhỏ (vài nghìn hàng mỗi lần, có nghỉ giữa các batch) để không giữ lock lâu, không làm replica lag, và không tạo WAL đột biến. Thêm NOT NULL an toàn trong PostgreSQL: ADD CONSTRAINT ... CHECK (col IS NOT NULL) NOT VALID, rồi VALIDATE CONSTRAINT (không khóa ghi), rồi mới SET NOT NULL (PG 12+ dùng được check đã validate nên không phải quét lại).",
      "Contract là bước hay bị quên, để lại cột rác và code ghi kép mãi mãi. Hãy tạo ticket xóa cột ngay khi bắt đầu expand, và chỉ xóa sau khi chắc chắn không còn phiên bản nào đọc cột cũ, kể cả job nền và service khác.",
    ],
    example: String.raw`ALTER TABLE users ADD COLUMN display_name text;          -- expand
-- deploy: ghi cả name và display_name; backfill theo batch
ALTER TABLE users ADD CONSTRAINT display_name_nn CHECK (display_name IS NOT NULL) NOT VALID;
ALTER TABLE users VALIDATE CONSTRAINT display_name_nn;
ALTER TABLE users ALTER COLUMN display_name SET NOT NULL;
-- release sau: ALTER TABLE users DROP COLUMN name;          -- contract`,
    followUps: [
      {
        question: "Đổi kiểu dữ liệu một cột trên bảng lớn mà không downtime thế nào?",
        answer: "Áp dụng expand-contract: thêm cột mới kiểu mới, ghi kép, backfill theo lô, chuyển đọc sang cột mới, rồi xóa cột cũ. ALTER COLUMN TYPE trực tiếp thường viết lại cả bảng và giữ khóa suốt quá trình.",
      },
      {
        question: "Backfill theo lô viết thế nào cho an toàn?",
        answer: "Cập nhật theo khoảng khóa chính (WHERE id BETWEEN x AND x + 5000 AND new_col IS NULL), commit sau mỗi lô, nghỉ giữa các lô, theo dõi replication lag và tải, và có thể dừng hay tiếp tục được. Không cập nhật cả bảng trong một transaction.",
      },
      {
        question: "Thêm cột có giá trị mặc định có khóa bảng lâu không?",
        answer: "Từ PostgreSQL 11, ADD COLUMN với default không volatile chỉ sửa metadata nên rất nhanh. Default volatile (như random() hay clock_timestamp()) vẫn phải viết lại cả bảng. MySQL 8 có ALGORITHM=INSTANT cho nhiều trường hợp thêm cột.",
      },
    ],
  },
  {
    id: "sql-senior-29",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["ddl", "locking", "lock-queue"],
    question: "Vì sao một câu ALTER TABLE 'chạy rất nhanh' vẫn có thể làm sập production?",
    answer: "ALTER TABLE cần lock ACCESS EXCLUSIVE. Nó phải chờ mọi transaction đang đọc bảng kết thúc, và trong lúc chờ thì mọi query mới tới bảng đó cũng phải xếp hàng sau nó. Một SELECT dài 5 phút sẽ khiến toàn bộ traffic vào bảng bị chặn trong 5 phút.",
    explanation: [
      "Đây là hiệu ứng lock queue. Bản thân câu DDL chỉ mất vài mili giây, nhưng thời gian chờ lock gây ra một hàng đợi dây chuyền. Connection pool đầy, health check fail, và cả service sập vì một thay đổi 'vô hại'.",
      "Phòng tránh: luôn SET lock_timeout = '3s' trước DDL để nó tự bỏ cuộc thay vì chặn mọi người, rồi retry vài lần có backoff. Kiểm tra pg_stat_activity tìm transaction dài trước khi chạy. Tách DDL thành các bước không cần rewrite bảng.",
      "Cũng cần biết thao tác nào rewrite cả bảng: đổi kiểu cột không tương thích, hay thêm cột với default volatile ở bản cũ. Những thao tác này giữ lock suốt thời gian rewrite. Dùng công cụ như pg-osc, gh-ost (MySQL), hoặc làm theo chiến lược expand-contract.",
    ],
    example: String.raw`SET lock_timeout = '3s';
SET statement_timeout = '15s';
ALTER TABLE orders ADD COLUMN note text;  -- metadata-only, nhưng vẫn cần lock`,
    followUps: [
      {
        question: "Tìm transaction dài đang có thể chặn DDL thế nào?",
        answer: "Truy vấn pg_stat_activity, sắp theo now() - xact_start, chú ý state 'idle in transaction'. Dùng pg_blocking_pids(pid) để thấy ai đang chặn ai.",
      },
      {
        question: "Vì sao nên retry DDL nhiều lần với lock_timeout ngắn thay vì chờ lâu?",
        answer: "Chờ lâu nghĩa là mọi query mới tới bảng xếp hàng sau DDL trong suốt thời gian đó. Chờ ngắn rồi bỏ cuộc thì hàng đợi tan ngay. Thử lại vài lần sẽ trúng khoảng trống giữa các transaction mà không gây gián đoạn.",
      },
      {
        question: "Công cụ nào giúp kiểm tra migration nguy hiểm trước khi chạy?",
        answer: "squawk (linter cho migration PostgreSQL), strong_migrations (Rails), và quy tắc của Atlas phát hiện các thao tác khóa bảng hay viết lại bảng, cảnh báo ngay trong PR.",
      },
    ],
  },
  {
    id: "sql-senior-09",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["outbox", "transaction", "messaging"],
    question: "Transactional outbox giải quyết vấn đề gì và triển khai thế nào?",
    answer: "Nó giải quyết vấn đề dual-write: cần vừa cập nhật DB vừa publish event, mà không thể đặt hai việc đó trong một transaction. Cách làm: ghi event vào bảng outbox trong cùng transaction với dữ liệu nghiệp vụ, rồi một relay đọc outbox và publish lên broker.",
    explanation: [
      "Nếu commit DB rồi mới publish, crash ở giữa là mất event. Nếu publish trước rồi mới commit, transaction rollback thì đã phát ra một event 'ma'. Outbox biến hai việc thành một commit nguyên tử: có dữ liệu thì chắc chắn có event.",
      "Relay có thể polling bảng outbox (SELECT ... FOR UPDATE SKIP LOCKED theo thứ tự id) hoặc đọc qua CDC (Debezium đọc WAL). Relay chỉ đảm bảo at-least-once, vì crash sau khi publish nhưng trước khi đánh dấu là đã gửi sẽ khiến event được gửi lại. Consumer phải idempotent theo event id.",
      "Vận hành: dọn bảng outbox định kỳ, đảm bảo thứ tự theo aggregate (partition key trên broker là aggregate id), và theo dõi độ trễ outbox (event cũ nhất chưa gửi) như một chỉ số SLO.",
    ],
    example: String.raw`BEGIN;
UPDATE orders SET status = 'paid' WHERE id = 42;
INSERT INTO outbox (aggregate_id, type, payload)
VALUES (42, 'OrderPaid', '{"orderId":42}');
COMMIT;`,
    followUps: [
      {
        question: "Relay outbox bằng polling cần chú ý gì về thứ tự?",
        answer: "Đọc theo id tăng dần nhưng id cấp ở thời điểm INSERT, không phải COMMIT, nên một transaction chậm có thể commit id nhỏ hơn sau khi relay đã đọc qua. Cần chừa khoảng an toàn theo thời gian, hoặc dùng CDC theo thứ tự commit của log.",
      },
      {
        question: "Bảng outbox có nên xóa ngay sau khi gửi không?",
        answer: "Có thể đánh dấu đã gửi rồi dọn định kỳ, hoặc xóa ngay. Với khối lượng lớn, partition theo thời gian và DROP partition cũ tránh bloat. Giữ lại một thời gian ngắn giúp debug và gửi lại khi cần.",
      },
      {
        question: "Inbox pattern ở phía consumer là gì?",
        answer: "Consumer ghi message id vào bảng inbox trong cùng transaction với việc xử lý nghiệp vụ. Message trùng bị chặn bởi unique constraint. Đây là cặp đối xứng với outbox để đạt hiệu ứng exactly-once giữa hai service.",
      },
    ],
  },
  {
    id: "sql-senior-12",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["cdc", "replication", "schema-evolution"],
    question: "Khi dùng CDC (Change Data Capture), cần xử lý những ngữ nghĩa nào?",
    answer: "Thứ tự (theo khóa hoặc theo transaction), giao hàng at-least-once dẫn tới bản ghi trùng, snapshot ban đầu nối liền với luồng thay đổi, xóa (tombstone), schema thay đổi theo thời gian, và giới hạn của replication slot.",
    explanation: [
      "CDC đọc log của DB (WAL, binlog) nên phản ánh đúng thứ tự commit. Nhưng khi đưa lên Kafka, thứ tự chỉ được giữ trong một partition. Hãy partition theo primary key, và consumer phải xử lý idempotent (upsert theo khóa và LSN).",
      "Snapshot ban đầu: phải chụp dữ liệu hiện có rồi nối với luồng thay đổi mà không mất hay trùng sự kiện. Các công cụ như Debezium xử lý việc này, nhưng cần hiểu cơ chế để khôi phục khi sự cố.",
      "Rủi ro vận hành lớn: replication slot không được consume sẽ giữ WAL lại mãi, làm đầy đĩa primary. Phải giám sát độ trễ slot và có quy trình xử lý. Thay đổi schema (đổi tên cột) phải tương thích với consumer, nên dùng schema registry và quy trình expand-contract.",
    ],
    followUps: [
      {
        question: "Logical replication của PostgreSQL khác physical replication thế nào?",
        answer: "Physical sao chép toàn bộ cluster ở mức byte của WAL, replica giống hệt và chỉ đọc. Logical giải mã WAL thành thay đổi theo từng bảng (INSERT, UPDATE, DELETE), cho phép chọn bảng, khác phiên bản, và là nền tảng của CDC như Debezium.",
      },
      {
        question: "REPLICA IDENTITY ảnh hưởng gì tới CDC?",
        answer: "Quyết định UPDATE và DELETE mang theo giá trị cũ nào. Mặc định chỉ có khóa chính. FULL mang toàn bộ hàng cũ (hữu ích cho consumer cần so sánh) nhưng tăng kích thước WAL.",
      },
      {
        question: "CDC có thấy được thay đổi schema không?",
        answer: "Logical replication của PostgreSQL không truyền DDL. Debezium theo dõi schema và gắn vào event, nhưng consumer vẫn phải xử lý được thay đổi. Quy trình expand-contract và schema registry giúp tránh làm vỡ consumer.",
      },
    ],
  },
  {
    id: "sql-senior-13",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["security", "row-level-security", "authorization"],
    question: "Row-level security (RLS) có thay thế được authorization ở service không? Cần kiểm thử RLS thế nào?",
    answer: "Không thay thế hoàn toàn. RLS là lớp phòng thủ chiều sâu ở tầng dữ liệu, rất tốt cho cách ly tenant, nhưng không thấy được ngữ cảnh nghiệp vụ như trạng thái workflow hay quyền hạn theo hành động. Kiểm thử bằng cách chạy truy vấn dưới từng role và tenant, cả trường hợp được phép lẫn bị từ chối.",
    explanation: [
      "RLS gắn policy vào bảng, ví dụ USING (tenant_id = current_setting('app.tenant_id')::uuid). Nhờ vậy query quên điều kiện tenant cũng không rò rỉ dữ liệu. Nhưng policy phụ thuộc vào biến session được set đúng: với connection pool, phải set ở đầu mỗi transaction (SET LOCAL) và không để sót sang request khác.",
      "Những bẫy cần biết: owner của bảng và superuser bỏ qua RLS (trừ khi FORCE ROW LEVEL SECURITY). View và function SECURITY DEFINER có thể vượt qua policy. Policy phức tạp còn làm planner kém hiệu quả, nên cần index trên tenant_id.",
      "Kiểm thử: viết test tự động chạy với role ứng dụng thật, đặt tenant A rồi thử đọc, sửa dữ liệu tenant B, và kiểm tra kết quả rỗng hoặc bị lỗi. Chạy các test này trong CI mỗi khi đổi migration hoặc policy.",
    ],
    followUps: [
      {
        question: "Đặt biến tenant cho RLS an toàn với connection pool thế nào?",
        answer: "Dùng SET LOCAL app.tenant_id trong từng transaction (tự hết hiệu lực khi transaction kết thúc), thay vì SET ở mức session có thể sót sang request sau khi kết nối được trả về pool.",
      },
      {
        question: "RLS ảnh hưởng hiệu năng thế nào?",
        answer: "Policy được thêm vào điều kiện của mọi truy vấn. Policy đơn giản trên cột có index (tenant_id) gần như không tốn thêm. Policy gọi hàm phức tạp hay subquery có thể làm planner chọn plan tệ. Đánh dấu hàm là LEAKPROOF khi phù hợp.",
      },
      {
        question: "Role nào bỏ qua RLS?",
        answer: "Superuser và role có thuộc tính BYPASSRLS luôn bỏ qua. Owner của bảng cũng bỏ qua, trừ khi bật ALTER TABLE ... FORCE ROW LEVEL SECURITY. Ứng dụng nên kết nối bằng role riêng không phải owner.",
      },
    ],
  },
  {
    id: "sql-senior-10",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["backup", "recovery", "pitr"],
    question: "Vì sao 'backup chạy thành công' chưa đủ để tin vào khả năng khôi phục (disaster recovery)?",
    answer: "Vì chỉ có bài kiểm tra restore mới chứng minh được backup dùng được. Cần định kỳ restore thật, đo thời gian khôi phục (RTO) và lượng dữ liệu mất (RPO), kiểm tra tính toàn vẹn, và đảm bảo quy trình chạy được khi người viết ra nó không có mặt.",
    explanation: [
      "Các kiểu thất bại phổ biến: file backup hỏng hoặc thiếu WAL nên không replay được tới thời điểm mong muốn. Restore 2TB mất 14 tiếng trong khi SLA cho phép 1 tiếng. Backup nằm cùng tài khoản cloud nên bị xóa cùng khi có sự cố bảo mật. Khóa mã hóa backup bị mất.",
      "Point-in-time recovery (PITR) kết hợp base backup với WAL archive, cho phép quay về ngay trước thời điểm có lệnh DELETE nhầm. Đây là kịch bản thường gặp hơn nhiều so với hỏng phần cứng, và replica không cứu được vì nó sao chép lệnh xóa ngay lập tức.",
      "Hãy biến restore thành một job tự động: hằng tuần restore vào môi trường riêng, chạy truy vấn kiểm tra (số hàng, checksum, dữ liệu mới nhất), và cảnh báo nếu thất bại. Lưu một bản sao ở tài khoản hoặc vùng khác với quyền xóa tách biệt (immutable/WORM).",
    ],
    followUps: [
      {
        question: "RPO và RTO khác nhau thế nào?",
        answer: "RPO (Recovery Point Objective) là lượng dữ liệu tối đa chấp nhận mất, tính theo thời gian. RTO (Recovery Time Objective) là thời gian tối đa để khôi phục dịch vụ. Hai mục tiêu này quyết định chiến lược backup, replication và chi phí.",
      },
      {
        question: "Logical backup (pg_dump) và physical backup (pgBackRest, base backup) khác nhau thế nào?",
        answer: "pg_dump xuất dữ liệu ở dạng SQL hay định dạng riêng, linh hoạt khi khôi phục từng bảng hay sang phiên bản khác, nhưng chậm với DB lớn và không hỗ trợ PITR. Physical backup sao chép file dữ liệu kèm WAL, khôi phục nhanh và hỗ trợ PITR.",
      },
      {
        question: "Khôi phục một bảng bị xóa nhầm mà không quay ngược cả DB thế nào?",
        answer: "Khôi phục PITR sang một instance tạm tới thời điểm ngay trước lệnh xóa, rồi xuất đúng bảng hay các hàng cần thiết và nạp lại vào DB đang chạy. Đây là lý do cần có quy trình khôi phục ra instance riêng.",
      },
    ],
  },
  {
    id: "sql-senior-15",
    level: "senior",
    section: "Vận hành & scale",
    topics: ["incident-response", "performance"],
    question: "Khi có incident database chậm, thứ tự ưu tiên xử lý là gì?",
    answer: "(1) Ổn định hệ thống và giảm tác động: giảm tải, tạm tắt tính năng nặng, kill query gây hại. (2) Thu thập bằng chứng trong lúc sự cố đang diễn ra. (3) Xác định nguyên nhân gần nhất (deploy, plan đổi, lock, tài nguyên). (4) Khắc phục. (5) Postmortem cho nguyên nhân gốc.",
    explanation: [
      "Nhìn nhanh theo thứ tự: pg_stat_activity (query nào đang chạy lâu, ai đang chờ lock, wait_event là gì), CPU, I/O và bộ nhớ của DB, số kết nối so với giới hạn, replication lag, và những gì vừa thay đổi (deploy, migration, cron job, traffic đột biến).",
      "Chụp lại bằng chứng trước khi khắc phục: danh sách query đang chạy, cây lock blocking, top query theo pg_stat_statements, và plan của query nghi vấn. Restart DB có thể làm hệ thống tạm hết chậm, nhưng xóa mất mọi manh mối và dễ tái diễn.",
      "Các công cụ khắc phục nhanh: pg_cancel_backend hoặc pg_terminate_backend cho query hoặc transaction gây chặn, rollback deploy gần nhất, bật cơ chế giảm tải (rate limit, feature flag), hoặc ANALYZE nếu nghi plan đổi. Sau sự cố, hãy bổ sung cảnh báo sớm cho đúng tín hiệu đã bỏ lỡ.",
    ],
    example: String.raw`-- Ai đang chặn ai?
SELECT pid, pg_blocking_pids(pid) AS blocked_by, state, wait_event_type,
       now() - xact_start AS xact_age, left(query, 80)
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY xact_age DESC NULLS LAST;`,
    followUps: [
      {
        question: "pg_cancel_backend và pg_terminate_backend khác nhau thế nào?",
        answer: "pg_cancel_backend hủy câu lệnh đang chạy nhưng giữ kết nối, ít gây ảnh hưởng. pg_terminate_backend đóng hẳn kết nối và rollback transaction, dùng khi transaction idle đang giữ khóa hay cancel không có tác dụng.",
      },
      {
        question: "CPU database đạt 100% đột ngột, kiểm tra gì đầu tiên?",
        answer: "pg_stat_statements hay Performance Insights xem truy vấn nào tiêu tốn nhiều thời gian nhất ngay lúc đó và so với bình thường, kiểm tra có deploy hay job mới không, và xem plan của truy vấn đó có đổi không (thường do thống kê hay một index bị xóa).",
      },
      {
        question: "Có nên failover sang replica khi primary chậm không?",
        answer: "Chỉ khi primary thực sự hỏng. Nếu chậm do truy vấn hay tải, replica được promote sẽ nhận cùng tải và cũng chậm, cộng thêm rủi ro mất dữ liệu và thời gian chuyển đổi. Xử lý nguyên nhân tải trước.",
      },
    ],
  },
]);
