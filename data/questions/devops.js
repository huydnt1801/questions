// Docker, K8s & CI/CD — thứ tự học: image → Kubernetes cốt lõi → scaling & độ tin cậy → CI/CD → IaC & môi trường → observability & chi phí.
globalThis.BACKEND_RECALL_QUESTION_BANK = (globalThis.BACKEND_RECALL_QUESTION_BANK || []).concat([
  // ---------- 1. Docker & image ----------
  {
    id: "devops-middle-01",
    level: "middle",
    section: "Docker & image",
    topics: ["dockerfile", "layer-cache", "multi-stage"],
    question: "Viết một Dockerfile tốt cho service backend như thế nào? Giải thích layer cache, multi-stage build, chọn base image, .dockerignore và chạy với user không phải root.",
    answer: "Sắp xếp lệnh từ ít thay đổi tới hay thay đổi: copy file khai báo dependency và cài dependency trước, rồi mới copy mã nguồn, để sửa code không làm mất cache bước cài đặt. Dùng multi-stage: stage build có compiler và công cụ, stage chạy chỉ chứa artifact cuối trên base image tối thiểu (distroless, alpine, scratch). Có .dockerignore để không gửi .git, node_modules, file bí mật vào build context. Chạy bằng user không phải root, ghim phiên bản base image.",
    explanation: [
      "Mỗi lệnh tạo một layer, và Docker dùng lại cache cho tới lệnh đầu tiên có input thay đổi, sau đó mọi lệnh phía sau đều chạy lại. COPY . . đặt trước RUN npm ci khiến mỗi lần sửa một dòng code là cài lại toàn bộ dependency. Đặt COPY package*.json và RUN npm ci trước, build từ vài phút còn vài giây.",
      "Multi-stage giúp image chạy không chứa compiler, source code, cache của trình quản lý gói hay công cụ build. Với Go build static (CGO_ENABLED=0), image cuối có thể dựa trên scratch hay distroless/static, chỉ vài MB. Image nhỏ pull nhanh hơn (scale nhanh hơn), ít lỗ hổng hơn, và ít công cụ cho kẻ tấn công dùng nếu container bị chiếm.",
      "Lỗi hay gặp: secret trong ARG hay COPY vào image (vẫn nằm trong layer dù xóa ở bước sau, nên dùng BuildKit --mount=type=secret), quên .dockerignore làm build context hàng GB và vô tình đưa .env vào image, RUN apt-get update và apt-get install ở hai dòng khác nhau làm cache cũ, chạy bằng root. Nên dùng ENTRYPOINT dạng exec (mảng JSON) để process nhận được tín hiệu.",
    ],
    example: String.raw`# syntax=docker/dockerfile:1
FROM golang:1.23 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY . .
RUN --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/api /api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]`,
    followUps: [
      {
        question: "Vì sao image distroless khó debug và xử lý thế nào?",
        answer: "Distroless không có shell hay công cụ (ls, curl), nên không kubectl exec vào để xem được. Dùng kubectl debug để gắn một ephemeral container có công cụ vào cùng pod, hay dùng biến thể :debug của image ở môi trường không phải production.",
      },
      {
        question: "Cache mount của BuildKit khác layer cache thế nào?",
        answer: "Layer cache dùng lại kết quả của cả bước khi input không đổi. Cache mount (--mount=type=cache) giữ một thư mục (cache module, cache compile) giữa các lần build ngay cả khi bước đó phải chạy lại, nên build tăng dần vẫn nhanh. Nội dung cache mount không nằm trong image cuối.",
      },
      {
        question: "Alpine có nhược điểm gì so với Debian slim hay distroless?",
        answer: "Alpine dùng musl libc thay vì glibc: một số binary hay thư viện native (Python wheel, ứng dụng Java dùng JNI) có thể lỗi hay chậm hơn, và DNS resolver của musl có hành vi khác. Với Go static thì không vấn đề, nhưng với ngôn ngữ có thành phần native nên cân nhắc Debian slim hay distroless.",
      },
    ],
  },
  {
    id: "devops-middle-02",
    level: "middle",
    section: "Docker & image",
    topics: ["image-tags", "digest", "immutability", "versioning"],
    question: "Vì sao deploy bằng tag latest (hay một tag bị ghi đè) là nguy hiểm? Nên đặt tag và tham chiếu image thế nào để deploy có thể tái lập và rollback được?",
    answer: "Tag là con trỏ có thể bị trỏ sang image khác. latest hay v1 hôm nay và ngày mai có thể khác nhau, nên các node pull vào các thời điểm khác nhau chạy các phiên bản khác nhau, rollback không chắc quay về đúng bản cũ, và không biết chính xác đang chạy gì. Đặt tag bất biến gắn với commit (git SHA hay số version), bật tính năng chặn ghi đè tag ở registry, và deploy bằng digest (image@sha256:...) khi cần chắc chắn tuyệt đối.",
    explanation: [
      "Kubernetes với imagePullPolicy IfNotPresent: node đã có image latest cũ sẽ không pull lại, trong khi node mới pull bản mới, nên cùng một Deployment chạy hai phiên bản khác nhau. Lỗi kiểu này rất khó điều tra.",
      "Digest là hash của nội dung image, nên không thể thay đổi. Quy trình tốt: CI build và push image với tag là git SHA, ghi lại digest, cập nhật manifest deploy với digest đó. Từ một pod đang chạy truy ngược được về commit và pipeline đã tạo ra nó.",
      "Build một lần, promote nhiều lần: cùng một image (cùng digest) đi từ staging lên production, chỉ cấu hình thay đổi theo môi trường. Build lại cho từng môi trường có thể tạo ra artifact khác nhau (dependency thay đổi giữa hai lần build), khiến thứ đã test ở staging không phải thứ chạy ở production.",
    ],
    followUps: [
      {
        question: "Base image FROM node:20 cũng là một tag có thể thay đổi. Có nên ghim theo digest không?",
        answer: "Ghim digest cho build tái lập và tránh bất ngờ, nhưng phải chủ động cập nhật để nhận bản vá bảo mật. Cách cân bằng là ghim digest và dùng bot (Renovate, Dependabot) tự tạo PR khi base image có bản mới, để cập nhật đi qua test và review.",
      },
      {
        question: "Registry nên có những chính sách gì?",
        answer: "Tag bất biến (chặn ghi đè), quét lỗ hổng khi push, chính sách dọn image cũ không còn dùng (giữ các bản đang chạy và một số bản gần nhất để rollback), quyền push chỉ dành cho pipeline CI, và ký image để môi trường chạy xác minh được nguồn gốc.",
      },
      {
        question: "Làm sao biết một pod đang chạy được build từ commit nào?",
        answer: "Gắn label OCI (org.opencontainers.image.revision, source) khi build, đặt tag là git SHA, xuất phiên bản và commit qua endpoint /version hay metric build_info, và annotation trên Deployment. Thông tin này rất cần khi điều tra sự cố.",
      },
    ],
  },
  {
    id: "devops-middle-03",
    level: "middle",
    section: "Docker & image",
    topics: ["volumes", "stateful-containers", "persistence"],
    question: "Dữ liệu ghi bên trong container mất khi nào? So sánh volume, bind mount và tmpfs, và nguyên tắc khi chạy ứng dụng có trạng thái trong container.",
    answer: "Filesystem của container là một lớp ghi tạm trên image, mất khi container bị xóa hay thay thế (deploy mới, pod bị lập lịch lại). Volume do runtime quản lý, tồn tại độc lập với container. Bind mount gắn một thư mục của host vào container (tiện cho dev, gắn chặt với host). tmpfs nằm trong RAM, cho dữ liệu tạm nhạy cảm. Nguyên tắc: ứng dụng nên stateless, mọi trạng thái cần giữ nằm ở dịch vụ bên ngoài (DB, object storage) hay volume bền vững được quản lý rõ ràng.",
    explanation: [
      "Ghi log hay file upload vào filesystem của container là lỗi phổ biến: dữ liệu mất khi pod restart, đĩa của node bị đầy dần (container writable layer làm node bị evict), và các replica khác nhau có dữ liệu khác nhau. Log ra stdout, file lên object storage.",
      "Trong Kubernetes, PersistentVolumeClaim yêu cầu lưu trữ bền vững, StorageClass quyết định loại đĩa (SSD, network disk). Đĩa mạng thường chỉ gắn được vào một node tại một thời điểm (ReadWriteOnce) và nằm trong một zone, nên pod dùng nó bị ràng buộc theo zone đó khi lập lịch lại.",
      "emptyDir dùng cho dữ liệu tạm dùng chung giữa các container trong pod (cache, file trung gian), mất khi pod bị xóa. Nên đặt sizeLimit để một pod không làm đầy đĩa của node.",
    ],
    followUps: [
      {
        question: "Vì sao đĩa node đầy có thể làm nhiều pod bị evict?",
        answer: "Kubelet theo dõi dung lượng đĩa (nodefs, imagefs). Khi vượt ngưỡng, nó dọn image không dùng rồi evict pod để giải phóng đĩa, ưu tiên pod dùng nhiều ephemeral storage. Một pod ghi log ra file hay cache không giới hạn có thể gây ảnh hưởng dây chuyền cho các pod khác trên node.",
      },
      {
        question: "readOnlyRootFilesystem có lợi gì?",
        answer: "Container không ghi được vào filesystem của chính nó, nên kẻ tấn công khó cài công cụ hay sửa binary, và lỗi ghi file ngoài ý muốn lộ ra sớm. Ứng dụng cần chỗ ghi tạm thì mount emptyDir cho đúng thư mục đó (/tmp).",
      },
      {
        question: "Bind mount có rủi ro gì khi dùng ở production?",
        answer: "Gắn chặt container với một host cụ thể, phụ thuộc cấu trúc thư mục và quyền của host, và bind mount các đường dẫn nhạy cảm (docker.sock, /etc, /) cho phép container điều khiển hay đọc toàn bộ host. Mount docker.sock gần như tương đương với cho quyền root trên host.",
      },
    ],
  },
  {
    id: "devops-senior-01",
    level: "senior",
    section: "Docker & image",
    topics: ["container-security", "image-scanning", "pod-security", "capabilities"],
    question: "Gia cố bảo mật cho container và pod trên Kubernetes gồm những lớp nào, từ image tới runtime?",
    answer: "Image: base tối thiểu, quét lỗ hổng trong CI và registry, không chứa bí mật, có SBOM và chữ ký. Pod: chạy non-root (runAsNonRoot), không privileged, bỏ hết Linux capabilities rồi thêm từng cái cần thiết, allowPrivilegeEscalation false, filesystem chỉ đọc, seccomp profile RuntimeDefault, không mount service account token nếu không cần. Cluster: Pod Security Admission mức restricted, NetworkPolicy mặc định từ chối, RBAC tối thiểu, admission policy chỉ cho image đã ký từ registry tin cậy.",
    explanation: [
      "Container chạy root kết hợp một lỗ hổng runtime hay kernel có thể dẫn tới chiếm quyền node. Privileged container hay hostPath mount / thì gần như không có ranh giới. Pod Security Standards (privileged, baseline, restricted) được thực thi bằng Pod Security Admission theo namespace.",
      "Mặc định mọi pod gọi được mọi pod khác trong cluster. NetworkPolicy mặc định từ chối rồi mở từng luồng cần thiết (frontend tới api, api tới db), để một pod bị chiếm không quét được toàn mạng nội bộ. Cần CNI hỗ trợ NetworkPolicy (Calico, Cilium).",
      "Service account token được mount tự động vào mọi pod. Nếu service account có quyền rộng (đọc Secret), kẻ chiếm được pod dùng token đó gọi Kubernetes API. Đặt automountServiceAccountToken: false khi không cần, và cấp quyền RBAC tối thiểu cho service account nào thực sự cần gọi API.",
    ],
    example: String.raw`securityContext:            # cấp pod
  runAsNonRoot: true
  seccompProfile: { type: RuntimeDefault }
containers:
  - name: api
    image: registry.example.com/api@sha256:3f1c...
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities: { drop: ["ALL"] }
automountServiceAccountToken: false`,
    followUps: [
      {
        question: "Quét image báo hàng trăm CVE, phần lớn trong gói hệ điều hành không dùng tới. Xử lý thế nào?",
        answer: "Giảm bề mặt trước: chuyển sang base tối thiểu (distroless) thường loại bỏ phần lớn CVE. Sau đó ưu tiên lỗ hổng có bản vá, mức nghiêm trọng cao, trong thành phần thực sự được dùng, và dùng VEX hay danh sách ngoại lệ có thời hạn cho những cái đã đánh giá là không ảnh hưởng.",
      },
      {
        question: "Phát hiện hành vi bất thường trong container đang chạy bằng cách nào?",
        answer: "Công cụ runtime security dựa trên eBPF (Falco, Tetragon) theo dõi syscall và cảnh báo khi có hành vi lạ: mở shell trong container production, ghi vào thư mục binary, kết nối mạng tới đích lạ, đọc file nhạy cảm.",
      },
      {
        question: "Vì sao không nên dùng hostNetwork hay hostPID cho ứng dụng thông thường?",
        answer: "hostNetwork cho pod dùng chung network namespace của node (thấy mọi interface, lắng nghe trên cổng của node, bỏ qua NetworkPolicy). hostPID cho thấy và tác động tới mọi process trên node. Chúng chỉ dành cho agent hệ thống có lý do cụ thể.",
      },
    ],
  },

  // ---------- 2. Kubernetes cốt lõi ----------
  {
    id: "devops-middle-04",
    level: "middle",
    section: "Kubernetes cốt lõi",
    topics: ["kubernetes-architecture", "controllers", "reconciliation"],
    question: "Điều gì xảy ra từ lúc chạy kubectl apply cho một Deployment tới khi pod nhận được traffic? Giải thích vai trò của API server, etcd, controller, scheduler, kubelet và mô hình reconciliation.",
    answer: "kubectl gửi manifest tới API server: xác thực, phân quyền, chạy admission (mutating rồi validating), lưu vào etcd. Deployment controller thấy trạng thái mong muốn mới và tạo hay cập nhật ReplicaSet. ReplicaSet controller tạo Pod. Scheduler chọn node cho pod chưa có node. Kubelet trên node đó pull image, tạo container qua container runtime, chạy probe. Khi readiness đạt, endpoint controller thêm pod vào EndpointSlice của Service và traffic bắt đầu tới. Mỗi controller liên tục so sánh trạng thái thực với trạng thái mong muốn và hành động để thu hẹp khoảng cách.",
    explanation: [
      "Reconciliation là ý tưởng cốt lõi: bạn khai báo trạng thái mong muốn (3 replica của image X), các controller tự đưa hệ thống về đó, kể cả khi có gì đó hỏng (node chết thì pod được tạo lại ở chỗ khác). Mọi thành phần giao tiếp qua API server, không gọi trực tiếp nhau.",
      "Hiểu chuỗi này giúp debug: pod ở Pending là do scheduler (không đủ tài nguyên, ràng buộc không thỏa mãn). ImagePullBackOff là kubelet không pull được image. CrashLoopBackOff là container khởi động rồi thoát. Running nhưng không nhận traffic là readiness chưa đạt hay selector của Service không khớp label.",
      "Admission webhook (Kyverno, OPA Gatekeeper, cũng như sidecar injector của mesh) có thể sửa hay từ chối manifest. Khi một tài nguyên được áp dụng khác với manifest bạn viết, hãy kiểm tra các mutating webhook. Webhook lỗi hay chậm có thể chặn việc tạo pod trên toàn cluster.",
    ],
    followUps: [
      {
        question: "Vì sao Deployment không quản lý pod trực tiếp mà qua ReplicaSet?",
        answer: "Mỗi phiên bản của pod template có một ReplicaSet riêng. Rolling update là việc tăng dần ReplicaSet mới và giảm dần ReplicaSet cũ, và rollback chỉ là tăng lại ReplicaSet cũ. Lịch sử phiên bản được giữ bằng các ReplicaSet cũ có số replica bằng 0.",
      },
      {
        question: "Etcd quan trọng thế nào và cần chăm sóc gì?",
        answer: "Etcd lưu toàn bộ trạng thái của cluster, mất etcd là mất cluster. Cần chạy số node lẻ (3 hay 5) để có đa số, đĩa nhanh vì etcd nhạy với độ trễ fsync, backup định kỳ có kiểm tra khôi phục, và giới hạn kích thước đối tượng hay số lượng tài nguyên. Dịch vụ managed (EKS, GKE) lo phần này cho bạn.",
      },
      {
        question: "Label và selector hoạt động thế nào, và lỗi nào hay gặp?",
        answer: "Service, Deployment, NetworkPolicy chọn pod theo label selector. Selector của Service không khớp label của pod (sai chính tả, thiếu label) khiến Service không có endpoint nào và mọi request lỗi. Selector của Deployment là bất biến sau khi tạo, muốn đổi thì phải tạo Deployment mới.",
      },
    ],
  },
  {
    id: "devops-middle-05",
    level: "middle",
    section: "Kubernetes cốt lõi",
    topics: ["requests", "limits", "qos", "scheduling"],
    question: "Resource requests và limits khác nhau thế nào về lập lịch và thực thi? Ba QoS class (Guaranteed, Burstable, BestEffort) được xác định ra sao và ảnh hưởng gì khi node thiếu tài nguyên?",
    answer: "Request là lượng tài nguyên được đảm bảo, scheduler dùng nó để xếp pod vào node (tổng request không vượt khả năng của node). Limit là trần: vượt CPU limit thì bị throttle, vượt memory limit thì container bị OOMKilled. Guaranteed: mọi container có request bằng limit cho cả CPU và bộ nhớ. Burstable: có request nhưng không đạt điều kiện Guaranteed. BestEffort: không đặt gì. Khi node thiếu bộ nhớ, BestEffort bị evict trước, rồi Burstable dùng vượt request, Guaranteed sau cùng.",
    explanation: [
      "Không đặt request: scheduler coi pod không cần gì, xếp quá nhiều pod lên một node, các pod tranh nhau tài nguyên và hiệu năng khó dự đoán. HPA theo CPU cũng không hoạt động vì phần trăm sử dụng được tính theo request.",
      "Request quá cao: lãng phí, node trống mà không xếp được thêm pod, chi phí cloud tăng. Request quá thấp: node bị xếp quá dày, hay xảy ra tranh chấp và eviction. Đặt request dựa trên mức sử dụng thực tế (khoảng p90 đến p95 khi tải bình thường), dùng dữ liệu từ metric hay khuyến nghị của VPA.",
      "Bộ nhớ không nén được nên limit là bắt buộc để bảo vệ node: nên đặt memory request bằng limit cho service quan trọng. CPU nén được (chỉ chậm đi), và nhiều tổ chức bỏ CPU limit cho service nhạy cảm latency để tránh throttling, chỉ giữ CPU request để đảm bảo phần chia công bằng.",
    ],
    example: String.raw`resources:
  requests:
    cpu: "500m"
    memory: "512Mi"
  limits:
    memory: "512Mi"   # memory request = limit
    # không đặt cpu limit để tránh CFS throttling cho service nhạy latency`,
    followUps: [
      {
        question: "Pod ở trạng thái Pending với lý do 'Insufficient cpu' dù node hiển thị CPU sử dụng thấp. Vì sao?",
        answer: "Scheduler xét tổng request đã cấp trên node chứ không phải mức sử dụng thực tế. Các pod khác đặt request cao nhưng dùng ít vẫn chiếm chỗ. Cần giảm request cho đúng thực tế hoặc thêm node.",
      },
      {
        question: "LimitRange và ResourceQuota dùng để làm gì?",
        answer: "LimitRange đặt giá trị request và limit mặc định, tối thiểu, tối đa cho pod trong namespace, nên pod quên khai báo vẫn có giá trị hợp lý. ResourceQuota giới hạn tổng tài nguyên và số đối tượng của cả namespace, tránh một team chiếm hết cluster.",
      },
      {
        question: "Ứng dụng Java hay Node.js biết giới hạn bộ nhớ của container bằng cách nào?",
        answer: "JVM hiện đại đọc giới hạn cgroup và tính heap theo MaxRAMPercentage. Node.js cần đặt --max-old-space-size theo limit. Go dùng GOMEMLIMIT. Nếu runtime không biết limit, heap có thể vượt quá và container bị OOMKilled trước khi GC kịp thu gom.",
      },
    ],
  },
  {
    id: "devops-middle-06",
    level: "middle",
    section: "Kubernetes cốt lõi",
    topics: ["configmap", "secret", "configuration"],
    question: "ConfigMap và Secret được đưa vào pod theo những cách nào? Khi cập nhật chúng, pod có nhận giá trị mới không? Secret trong Kubernetes thực sự an toàn tới mức nào?",
    answer: "Có hai cách: biến môi trường (chỉ đọc lúc container khởi động, cập nhật cần restart pod) hoặc mount thành file (kubelet cập nhật file sau một khoảng trễ, trừ khi dùng subPath, nhưng ứng dụng phải tự đọc lại). Secret mặc định chỉ mã hóa base64 và lưu trong etcd, ai có quyền đọc Secret trong namespace hay truy cập etcd là đọc được. Cần bật mã hóa etcd at rest, RBAC chặt, và thường dùng secret manager bên ngoài (External Secrets Operator, CSI Secrets Store).",
    explanation: [
      "Cập nhật cấu hình an toàn: cách phổ biến là đưa hash của ConfigMap vào annotation của pod template (Helm, Kustomize hỗ trợ), nên ConfigMap đổi thì Deployment rolling update và mọi pod nhận cấu hình mới một cách có kiểm soát, có thể rollback. Hot reload qua file mount tiện nhưng các pod đổi cấu hình vào thời điểm khác nhau và không có rollout dần.",
      "ConfigMap bất biến (immutable: true) giảm tải cho API server và tránh thay đổi ngoài ý muốn. Mỗi phiên bản cấu hình là một ConfigMap mới (thêm hậu tố hash vào tên), và Deployment trỏ tới tên mới.",
      "Bí mật trong biến môi trường dễ lộ hơn file: xuất hiện trong kubectl describe, trong crash dump, trong /proc của process, bị thư viện log in ra khi in toàn bộ môi trường. Mount dạng file với quyền đọc giới hạn an toàn hơn.",
    ],
    followUps: [
      {
        question: "External Secrets Operator hoạt động thế nào?",
        answer: "Bạn khai báo ExternalSecret trỏ tới khóa trong secret manager (AWS Secrets Manager, Vault, GCP). Operator đọc giá trị và tạo hay đồng bộ một Kubernetes Secret, làm mới định kỳ. Nguồn sự thật và quyền truy cập nằm ở secret manager, và Git chỉ chứa tham chiếu chứ không chứa giá trị.",
      },
      {
        question: "Sealed Secrets hay SOPS giải quyết vấn đề gì trong GitOps?",
        answer: "Cho phép commit bí mật đã mã hóa vào Git: chỉ controller trong cluster (Sealed Secrets) hay người và hệ thống có khóa KMS (SOPS) mới giải mã được. Nhờ vậy toàn bộ trạng thái nằm trong Git mà không lộ bí mật. Đánh đổi là quy trình xoay vòng khóa và bí mật phức tạp hơn.",
      },
      {
        question: "Vì sao mount bằng subPath thì file không được cập nhật?",
        answer: "subPath mount trực tiếp một file cụ thể tại thời điểm tạo container, còn cơ chế cập nhật của kubelet dựa trên việc thay symlink của cả thư mục. Muốn tự động cập nhật thì mount cả thư mục ConfigMap thay vì từng file bằng subPath.",
      },
    ],
  },
  {
    id: "devops-middle-07",
    level: "middle",
    section: "Kubernetes cốt lõi",
    topics: ["service", "ingress", "gateway-api", "networking"],
    question: "Các loại Service (ClusterIP, NodePort, LoadBalancer, headless) khác nhau thế nào? Ingress và Gateway API đưa traffic từ internet vào service ra sao?",
    answer: "ClusterIP: địa chỉ ảo chỉ trong cluster, mặc định. NodePort: mở một cổng trên mọi node chuyển vào service. LoadBalancer: yêu cầu cloud tạo load balancer bên ngoài trỏ vào service. Headless (clusterIP: None): DNS trả về trực tiếp IP của từng pod, dùng cho StatefulSet hay client-side load balancing. Ingress là quy tắc định tuyến HTTP (host, path) được một ingress controller (nginx, Traefik, controller của cloud) thực thi. Gateway API là thế hệ kế tiếp, tách vai trò hạ tầng và ứng dụng, hỗ trợ nhiều giao thức và chia traffic theo trọng số.",
    explanation: [
      "Mỗi Service kiểu LoadBalancer thường tạo một load balancer cloud riêng (có chi phí). Vì vậy thường chỉ có một hay vài LoadBalancer cho ingress controller, rồi định tuyến tới hàng chục service bằng quy tắc Ingress.",
      "Đường đi của request: DNS, load balancer cloud, ingress controller (kết thúc TLS, định tuyến theo host và path), Service, pod. Mỗi bước có timeout và giới hạn riêng (body size, idle timeout), và lỗi 502/504 cần xác định đang xảy ra ở bước nào.",
      "Gateway API tách thành GatewayClass và Gateway (do đội hạ tầng quản lý: cổng, TLS, loại load balancer) và HTTPRoute (do team ứng dụng quản lý: định tuyến cho service của họ). Hỗ trợ chuẩn hóa những thứ trước đây phụ thuộc annotation riêng của từng controller: chia traffic theo trọng số cho canary, khớp header, gRPC route.",
    ],
    followUps: [
      {
        question: "externalTrafficPolicy: Local có tác dụng gì?",
        answer: "Traffic từ bên ngoài chỉ được chuyển tới pod trên chính node nhận nó, nên giữ được IP nguồn thật của client và bớt một bước nhảy giữa các node. Đổi lại, node không có pod sẽ trả lỗi health check và load balancer phải bỏ qua nó, và tải có thể không đều nếu pod phân bố lệch.",
      },
      {
        question: "Gọi service trong cluster bằng tên nào?",
        answer: "Trong cùng namespace dùng tên ngắn (orders). Khác namespace dùng orders.shop hay đầy đủ orders.shop.svc.cluster.local. Tên đầy đủ có dấu chấm cuối giúp tránh việc resolver thử nhiều search domain (do ndots:5) và giảm truy vấn DNS thừa.",
      },
      {
        question: "Vì sao kết nối dài hạn qua ClusterIP có thể phân phối tải không đều?",
        answer: "kube-proxy cân bằng theo kết nối khi kết nối được mở, không theo từng request. gRPC hay HTTP/2 giữ một kết nối cho rất nhiều request, nên một client có thể dồn hết tải vào một pod. Dùng client-side load balancing với headless service, hay mesh hoặc proxy L7.",
      },
    ],
  },
  {
    id: "devops-senior-02",
    level: "senior",
    section: "Kubernetes cốt lõi",
    topics: ["pod-termination", "prestop", "zero-downtime"],
    question: "Mô tả chính xác trình tự khi Kubernetes tắt một pod (khi deploy hay scale down). Vì sao vẫn có request lỗi 502 dù ứng dụng đã xử lý SIGTERM đúng, và khắc phục thế nào?",
    answer: "Pod chuyển sang Terminating. Song song hai việc: (1) kubelet chạy preStop hook, rồi gửi SIGTERM, chờ tối đa terminationGracePeriodSeconds rồi SIGKILL. (2) endpoint controller gỡ pod khỏi EndpointSlice, rồi kube-proxy, ingress controller và load balancer cloud cập nhật dần. Vì (2) chậm hơn (1), ứng dụng có thể đã đóng listener trong khi traffic mới vẫn được gửi tới, gây lỗi. Khắc phục bằng preStop sleep vài giây để thông tin gỡ endpoint lan truyền hết trước khi ứng dụng ngừng nhận kết nối, rồi mới graceful shutdown.",
    explanation: [
      "Đây là race condition kinh điển của zero-downtime deploy trên Kubernetes: không có cơ chế nào đảm bảo mọi thành phần định tuyến đã ngừng gửi traffic trước khi container nhận SIGTERM. Ingress controller và load balancer cloud có thể mất vài giây tới hàng chục giây để cập nhật.",
      "preStop: exec sleep 10 (hay action sleep từ Kubernetes 1.30, không cần có lệnh sleep trong image distroless). Trong lúc chờ, ứng dụng vẫn phục vụ bình thường, nên request tới trong khoảng này vẫn thành công. terminationGracePeriodSeconds phải lớn hơn thời gian preStop cộng thời gian ứng dụng xử lý xong các request đang chạy.",
      "Phía ứng dụng sau SIGTERM: ngừng nhận kết nối mới, đặt keep-alive để đóng kết nối idle (client mở kết nối mới tới pod khác), hoàn tất request đang xử lý, dừng consumer và commit offset, đóng kết nối DB. Load balancer cloud cũng có deregistration delay cần được đặt phù hợp.",
    ],
    example: String.raw`spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: api
      lifecycle:
        preStop:
          sleep:
            seconds: 10   # K8s >= 1.30; bản cũ: exec: ["sleep", "10"]
      readinessProbe:
        httpGet: { path: /ready, port: 8080 }
        periodSeconds: 5`,
    followUps: [
      {
        question: "Ứng dụng có nên tự fail readiness probe khi nhận SIGTERM không?",
        answer: "Có thể làm thêm, nhưng không đủ một mình: pod ở trạng thái Terminating đã bị gỡ khỏi endpoint bất kể readiness. Vấn đề nằm ở độ trễ lan truyền, nên preStop sleep vẫn là biện pháp chính. Fail readiness hữu ích hơn cho các hệ thống tự kiểm tra health (load balancer gọi trực tiếp /ready).",
      },
      {
        question: "Kết nối keep-alive từ ingress tới pod gây vấn đề gì khi tắt pod?",
        answer: "Ingress giữ kết nối idle tới pod và có thể gửi request mới vào kết nối đó ngay lúc pod đóng nó, gây 502. Phía ứng dụng nên gửi header Connection: close hay để HTTP/2 GOAWAY trong giai đoạn tắt, và idle timeout của ứng dụng nên dài hơn của proxy phía trước.",
      },
      {
        question: "Làm sao kiểm chứng deploy thực sự không có downtime?",
        answer: "Chạy công cụ tạo tải liên tục (k6, vegeta) trong lúc rolling deploy và scale down, đếm số request lỗi. Mục tiêu là không có lỗi nào. Đưa bài kiểm tra này vào pipeline cho service quan trọng.",
      },
    ],
  },
  {
    id: "devops-senior-03",
    level: "senior",
    section: "Kubernetes cốt lõi",
    topics: ["affinity", "topology-spread", "taints", "pdb"],
    question: "Làm sao đảm bảo các replica của một service quan trọng không cùng nằm trên một node hay một zone, và không bị gỡ hết cùng lúc khi bảo trì node? Giải thích affinity, topology spread constraints, taints/tolerations và PodDisruptionBudget.",
    answer: "topologySpreadConstraints rải pod đều theo zone và node (maxSkew), là cách hiện đại để phân tán. podAntiAffinity cấm hay hạn chế đặt các pod cùng loại chung một node. Taints trên node đẩy các pod không có toleration tương ứng ra xa (dành node GPU hay node hệ thống). nodeAffinity hút pod về node có đặc điểm cụ thể. PodDisruptionBudget giới hạn số pod bị gỡ cùng lúc trong các gián đoạn tự nguyện (drain node khi nâng cấp, autoscaler thu hẹp cluster).",
    explanation: [
      "Không có ràng buộc, scheduler có thể xếp cả 3 replica lên cùng một node, và node đó chết là service sập hoàn toàn dù có 3 replica. Topology spread với topologyKey zone đảm bảo service sống sót khi mất một availability zone.",
      "Ràng buộc 'cứng' (requiredDuringScheduling, whenUnsatisfiable: DoNotSchedule) có thể khiến pod Pending mãi khi không thỏa mãn được (ít node hơn số replica). Ràng buộc 'mềm' (preferred, ScheduleAnyway) cố gắng hết sức nhưng vẫn chạy. Chọn theo mức quan trọng của service.",
      "PDB không bảo vệ khỏi gián đoạn không tự nguyện (node chết đột ngột). Nó chỉ ngăn các thao tác dùng eviction API gỡ quá nhiều pod cùng lúc. PDB quá chặt (minAvailable bằng số replica) chặn hoàn toàn việc drain node, khiến nâng cấp cluster bị kẹt.",
    ],
    example: String.raw`topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector: { matchLabels: { app: payments } }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: payments }
spec:
  maxUnavailable: 1
  selector: { matchLabels: { app: payments } }`,
    followUps: [
      {
        question: "Vì sao cần ít nhất 3 replica (chứ không phải 2) cho service quan trọng?",
        answer: "Với 2 replica, khi một replica đang được cập nhật hay node của nó đang bảo trì thì chỉ còn 1, và một sự cố bất kỳ là sập hoàn toàn. 3 replica trải trên 3 zone chịu được mất một zone trong khi vẫn còn dự phòng, và PDB maxUnavailable 1 vẫn cho phép bảo trì.",
      },
      {
        question: "Taint NoSchedule khác NoExecute thế nào?",
        answer: "NoSchedule chỉ ngăn pod mới được xếp lên node, pod đang chạy giữ nguyên. NoExecute còn evict các pod đang chạy không có toleration. Kubernetes tự thêm taint NoExecute khi node không phản hồi, và tolerationSeconds quyết định pod chờ bao lâu trước khi bị chuyển đi.",
      },
      {
        question: "Rải pod qua nhiều zone có chi phí gì?",
        answer: "Truyền dữ liệu giữa các zone tính phí trên hầu hết cloud và tăng latency một chút. Service nói chuyện nhiều với nhau có thể tốn đáng kể. Kết hợp topology-aware routing để ưu tiên gọi trong cùng zone khi có thể.",
      },
    ],
  },

  // ---------- 3. Scaling & độ tin cậy ----------
  {
    id: "devops-middle-08",
    level: "middle",
    section: "Scaling & độ tin cậy",
    topics: ["hpa", "autoscaling", "keda", "vpa"],
    question: "Horizontal Pod Autoscaler hoạt động thế nào? Những lỗi cấu hình nào khiến autoscaling không hiệu quả, và khi nào nên scale theo metric khác CPU (độ dài queue, request mỗi giây)?",
    answer: "HPA định kỳ (mặc định 15 giây) lấy metric và tính số replica mong muốn bằng replica hiện tại nhân tỉ lệ giữa giá trị hiện tại và mục tiêu, trong khoảng min và max. Scale up nhanh, scale down có cửa sổ ổn định (mặc định 5 phút) để tránh dao động. Lỗi hay gặp: không đặt CPU request (phần trăm CPU không tính được), mục tiêu quá cao không kịp phản ứng với đợt tăng đột biến, minReplicas quá thấp, và scale theo CPU cho workload I/O-bound. Worker xử lý queue nên scale theo độ dài hay độ trễ queue (KEDA), API theo request mỗi giây hay độ trễ.",
    explanation: [
      "Scale không tức thì: phát hiện metric tăng (vài chục giây), tạo pod, pull image, khởi động ứng dụng (JVM có thể mất 30–60 giây), readiness đạt, rồi mới nhận traffic. Với đợt tăng đột biến, tổng độ trễ có thể vài phút. Cần dư địa (target CPU khoảng 60–70% thay vì 90%), minReplicas đủ cho tải nền, và tối ưu thời gian khởi động.",
      "Workload I/O-bound (chủ yếu chờ DB hay API khác) có CPU thấp ngay cả khi quá tải, nên HPA theo CPU không bao giờ kích hoạt. Hãy scale theo metric phản ánh đúng áp lực: số request đang xử lý, độ trễ p95, hay consumer lag. KEDA cung cấp sẵn các scaler cho Kafka, RabbitMQ, SQS, Prometheus, và hỗ trợ scale về 0.",
      "Scale không giải quyết được nút cổ chai ở phía sau: thêm 50 pod gọi vào một database đã quá tải chỉ làm database chết nhanh hơn. Đặt maxReplicas theo khả năng của downstream, và kết hợp với connection pool hay rate limit.",
    ],
    example: String.raw`apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 4
  maxReplicas: 40
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 65 } }
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies: [{ type: Percent, value: 20, periodSeconds: 60 }]`,
    followUps: [
      {
        question: "VPA khác HPA thế nào và có dùng chung được không?",
        answer: "VPA điều chỉnh request và limit của từng pod theo mức sử dụng thực tế, thường đòi hỏi tạo lại pod. Không nên để VPA và HPA cùng điều khiển theo CPU của một workload vì chúng tác động lẫn nhau. Cách hay dùng là VPA ở chế độ chỉ khuyến nghị để đặt request đúng, còn HPA lo số replica.",
      },
      {
        question: "Scale về 0 có lợi và hại gì?",
        answer: "Tiết kiệm chi phí cho workload chạy không thường xuyên (worker xử lý batch, môi trường preview). Đổi lại, request hay message đầu tiên sau khi về 0 phải chờ pod khởi động (cold start), không hợp với API cần latency thấp.",
      },
      {
        question: "Biết trước đợt tăng tải (flash sale lúc 20h) thì có cần chờ HPA không?",
        answer: "Không nên chờ. Scale trước theo lịch (KEDA cron scaler, CronJob điều chỉnh minReplicas), làm ấm cache và connection pool, và kiểm tra đủ tài nguyên cluster (node) từ trước, vì cluster autoscaler cũng cần vài phút để thêm node.",
      },
    ],
  },
  {
    id: "devops-middle-09",
    level: "middle",
    section: "Scaling & độ tin cậy",
    topics: ["namespaces", "rbac", "network-policy", "multi-team"],
    question: "Nhiều team dùng chung một cluster Kubernetes thì cần những cơ chế cô lập nào: namespace, RBAC, ResourceQuota, NetworkPolicy, và đâu là giới hạn của việc chia sẻ cluster?",
    answer: "Namespace là ranh giới logic cho tên và chính sách. RBAC giới hạn mỗi team chỉ thao tác trong namespace của mình. ResourceQuota và LimitRange chống một team chiếm hết tài nguyên. NetworkPolicy chặn giao tiếp mạng không được phép giữa các namespace. Pod Security Admission chặn pod nguy hiểm. Giới hạn: các team vẫn dùng chung control plane, node, kernel và các CRD toàn cluster, nên cô lập không mạnh bằng cluster riêng. Workload không tin cậy hay yêu cầu tuân thủ nghiêm ngặt nên có cluster hay node pool riêng.",
    explanation: [
      "RBAC thực tế: mỗi team có Role cho phép quản lý Deployment, Service, ConfigMap trong namespace của họ, nhưng không được đọc Secret của namespace khác, không được sửa tài nguyên toàn cluster (ClusterRole, CRD, node). Kiểm tra quyền bằng kubectl auth can-i --as.",
      "Noisy neighbor vẫn có thể xảy ra trên cùng node dù có quota: tranh chấp I/O đĩa, băng thông mạng, cache CPU. Workload nhạy cảm có thể được tách sang node pool riêng bằng taint và toleration.",
      "Cluster riêng cho mỗi team cho cô lập mạnh nhất nhưng tốn chi phí và công vận hành (nâng cấp, add-on, giám sát nhân lên). Mô hình phổ biến là vài cluster dùng chung theo môi trường và mức độ quan trọng, cộng cluster riêng cho trường hợp đặc biệt.",
    ],
    followUps: [
      {
        question: "Một team cần cài CRD và operator riêng trong cluster dùng chung thì sao?",
        answer: "CRD là tài nguyên toàn cluster, ảnh hưởng tới mọi người và có thể xung đột phiên bản. Thường do platform team quản lý và review, hoặc team đó dùng cluster riêng. vCluster (cluster ảo trong namespace) là một lựa chọn trung gian cho phép mỗi team có control plane ảo riêng.",
      },
      {
        question: "Bắt đầu áp dụng NetworkPolicy trên một cluster đang chạy mà không làm hỏng gì thế nào?",
        answer: "Quan sát luồng traffic thực tế trước (Cilium Hubble, flow logs), viết policy cho phép các luồng đó, áp dụng ở chế độ audit nếu CNI hỗ trợ, rồi mới thêm policy mặc định từ chối theo từng namespace. Đừng quên cho phép DNS tới kube-dns, nếu thiếu thì mọi thứ hỏng.",
      },
      {
        question: "Vì sao quyền đọc Secret trong một namespace gần như là quyền chiếm namespace đó?",
        answer: "Secret chứa token của service account, mật khẩu database, khóa API, và chứng chỉ TLS. Ai đọc được chúng có thể đóng vai các service và truy cập dữ liệu. Quyền get và list Secret nên được cấp rất hạn chế.",
      },
    ],
  },
  {
    id: "devops-middle-17",
    level: "middle",
    section: "Scaling & độ tin cậy",
    topics: ["rolling-update", "max-surge", "zero-downtime-deploy"],
    question: "Cấu hình rolling update (maxSurge, maxUnavailable, minReadySeconds, progressDeadlineSeconds) ảnh hưởng thế nào tới tốc độ và độ an toàn của deploy? Liệt kê checklist để một Deployment đạt zero-downtime.",
    answer: "maxSurge: số pod được tạo vượt quá số replica mong muốn trong lúc cập nhật. maxUnavailable: số pod được phép không sẵn sàng. Mặc định 25% và 25%. minReadySeconds: pod phải sẵn sàng liên tục trong bao lâu mới được tính là available, giúp phát hiện pod crash ngay sau khi khởi động. progressDeadlineSeconds: quá thời gian này mà không tiến triển thì rollout được đánh dấu thất bại. Checklist zero-downtime: readiness probe đúng, maxUnavailable 0 cho service ít replica, graceful shutdown kèm preStop, PDB, đủ tài nguyên cho pod dư, và thay đổi tương thích ngược.",
    explanation: [
      "maxUnavailable: 0, maxSurge: 1 là cách an toàn nhất (luôn đủ công suất) nhưng chậm và cần tài nguyên dư cho một pod thêm. maxSurge cao cập nhật nhanh hơn nhưng cần nhiều tài nguyên tạm thời, và có thể khiến pod mới Pending nếu cluster không còn chỗ.",
      "Readiness probe là điều kiện quan trọng nhất: nếu readiness trả OK trước khi ứng dụng thật sự sẵn sàng (cache chưa nạp, kết nối DB chưa xong), traffic tới quá sớm và lỗi. Nếu readiness kiểm tra cả dependency bên ngoài, một sự cố của dependency làm mọi pod bị gỡ cùng lúc. Readiness nên phản ánh khả năng phục vụ của chính pod.",
      "Rollout thất bại không tự rollback: Deployment chỉ dừng lại và báo ProgressDeadlineExceeded, pod cũ vẫn chạy phần còn lại. Pipeline nên chờ kubectl rollout status và rollback tự động khi thất bại, hoặc dùng Argo Rollouts để có canary kèm phân tích metric và tự động hủy.",
    ],
    followUps: [
      {
        question: "Vì sao minReadySeconds hữu ích dù đã có readiness probe?",
        answer: "Một số lỗi chỉ xuất hiện sau khi pod đã ready vài giây (crash khi nhận request đầu tiên, rò rỉ bộ nhớ nhanh). minReadySeconds bắt pod chứng minh ổn định trong một khoảng thời gian trước khi rollout tiếp tục thay thế pod cũ.",
      },
      {
        question: "Rollback Deployment bằng lệnh nào và có hạn chế gì?",
        answer: "kubectl rollout undo quay về ReplicaSet trước đó. Hạn chế: không hoàn tác migration database hay thay đổi dữ liệu, và nếu dùng GitOps thì controller sẽ đồng bộ lại theo Git. Trong GitOps, rollback đúng cách là revert commit trong Git.",
      },
      {
        question: "Recreate strategy dùng khi nào?",
        answer: "Khi hai phiên bản không thể chạy cùng lúc (ứng dụng giữ khóa độc quyền trên một tài nguyên, migration không tương thích, chỉ được có một consumer). Chấp nhận downtime ngắn. Hầu hết service stateless nên dùng rolling update.",
      },
    ],
  },
  {
    id: "devops-senior-04",
    level: "senior",
    section: "Scaling & độ tin cậy",
    topics: ["cluster-autoscaler", "karpenter", "bin-packing", "spot"],
    question: "Cluster autoscaler hay Karpenter quyết định thêm và bớt node thế nào? Làm sao cân bằng giữa chi phí (bin-packing, spot instance) và độ tin cậy?",
    answer: "Thêm node khi có pod Pending vì thiếu tài nguyên, và chọn loại node phù hợp với yêu cầu của pod (Karpenter chọn linh hoạt từ nhiều loại instance). Bớt node khi node sử dụng thấp và các pod trên đó có thể dời đi (tôn trọng PDB, không có pod bị đánh dấu không được evict). Tiết kiệm bằng request chính xác để xếp chặt, consolidation (gom pod để bỏ node thừa), và spot instance cho workload chịu được gián đoạn. Độ tin cậy cần dư địa công suất, đa dạng loại instance cho spot, và PDB.",
    explanation: [
      "Autoscaler dựa trên request, không dựa trên sử dụng thực tế. Request bị đặt cao gấp đôi thực tế nghĩa là trả tiền cho gấp đôi số node. Request chính xác là đòn bẩy chi phí lớn nhất trên Kubernetes.",
      "Spot instance rẻ hơn 60–90% nhưng có thể bị thu hồi với thông báo ngắn (2 phút trên AWS). Hợp với worker không trạng thái, batch, môi trường dev. Đa dạng hóa loại và kích thước instance giảm khả năng bị thu hồi đồng loạt. Service quan trọng nên giữ một phần trên on-demand.",
      "Consolidation quá mạnh làm pod bị dời liên tục, gây cold start, mất cache, và ảnh hưởng latency. Cấu hình ngưỡng và thời gian chờ hợp lý, đánh dấu pod nhạy cảm để không bị gom (annotation do-not-disrupt), và đảm bảo PDB cùng graceful shutdown cho mọi service.",
    ],
    followUps: [
      {
        question: "Vì sao pod có thể Pending vài phút khi có đợt tăng tải dù autoscaler đang chạy?",
        answer: "Tạo node mới cần thời gian: cloud khởi tạo máy, node join cluster, DaemonSet khởi động, pull image. Tổng thường mất 1–5 phút. Giải pháp là giữ dư địa bằng pod 'đệm' có priority thấp (overprovisioning) bị đẩy ra ngay khi pod thật cần chỗ, hoặc scale trước theo lịch.",
      },
      {
        question: "Xử lý thông báo thu hồi spot instance thế nào?",
        answer: "Dùng handler (AWS Node Termination Handler, hay tích hợp sẵn của Karpenter) bắt thông báo, cordon và drain node ngay để pod được graceful shutdown và lập lịch lại ở nơi khác trong 2 phút báo trước. Ứng dụng phải xử lý SIGTERM đúng và hoàn tất nhanh.",
      },
      {
        question: "Đo hiệu quả sử dụng tài nguyên của cluster bằng chỉ số nào?",
        answer: "So sánh tổng sử dụng thực tế với tổng request, và tổng request với tổng khả năng của node. Khoảng cách đầu tiên là lãng phí do request cao, khoảng cách thứ hai là lãng phí do xếp không chặt. Công cụ như Kubecost hay OpenCost phân bổ chi phí theo namespace.",
      },
    ],
  },
  {
    id: "devops-senior-05",
    level: "senior",
    section: "Scaling & độ tin cậy",
    topics: ["statefulset", "databases-on-kubernetes", "operators"],
    question: "StatefulSet khác Deployment thế nào? Có nên chạy database production trên Kubernetes không, và nếu có thì cần những gì?",
    answer: "StatefulSet cho mỗi pod một danh tính ổn định (tên có số thứ tự, DNS riêng qua headless service), một PersistentVolume riêng đi theo pod khi lập lịch lại, và khởi động hay cập nhật theo thứ tự. Phù hợp với hệ thống phân tán có trạng thái. Chạy database trên Kubernetes khả thi với operator trưởng thành (CloudNativePG, Strimzi cho Kafka, Vitess) và đội ngũ hiểu cả database lẫn Kubernetes. Với phần lớn tổ chức, database managed của cloud vẫn là lựa chọn ít rủi ro hơn.",
    explanation: [
      "StatefulSet chỉ giải quyết danh tính và lưu trữ. Nó không biết cách replication, failover, backup, nâng cấp phiên bản database. Operator đóng gói kiến thức vận hành đó thành controller: phát hiện primary chết và promote replica, backup lên object storage, nâng cấp từng node theo đúng thứ tự.",
      "Rủi ro: đĩa mạng gắn với một zone, nên pod không thể dời sang zone khác khi zone đó gặp sự cố. Hiệu năng đĩa mạng có thể thấp hơn đĩa local. Node bị drain khi nâng cấp cluster làm database failover. Một lỗi cấu hình Kubernetes (xóa nhầm namespace, PVC với reclaimPolicy Delete) có thể xóa dữ liệu.",
      "Lý do để chạy trên Kubernetes: nhất quán công cụ vận hành, môi trường on-premise hay đa cloud không có dịch vụ managed tương đương, cần nhiều instance nhỏ (môi trường preview mỗi PR một database). Hãy đánh giá năng lực đội ngũ trung thực trước khi quyết định.",
    ],
    followUps: [
      {
        question: "PersistentVolume reclaimPolicy Delete và Retain khác nhau thế nào?",
        answer: "Delete xóa đĩa thật khi PVC bị xóa, Retain giữ lại đĩa để khôi phục thủ công. Với dữ liệu quan trọng nên dùng Retain, kết hợp backup độc lập với cluster, vì một lệnh xóa namespace nhầm có thể kéo theo xóa toàn bộ PVC.",
      },
      {
        question: "Vì sao StatefulSet cập nhật pod theo thứ tự ngược (từ số lớn nhất)?",
        answer: "Thường pod số 0 là primary hay node khởi tạo cluster. Cập nhật từ cuối về đầu để thay các replica trước, giữ primary tới sau cùng, giảm số lần failover. partition trong updateStrategy cho phép cập nhật dần một phần để kiểm tra (canary cho StatefulSet).",
      },
      {
        question: "Kafka hay Redis trên Kubernetes cần lưu ý gì về mạng?",
        answer: "Client cần kết nối tới từng broker hay node cụ thể (không qua một Service cân bằng chung), nên mỗi pod cần địa chỉ ổn định và được quảng bá đúng (advertised listeners), kể cả cho client ngoài cluster. Operator như Strimzi xử lý phần này, còn tự cấu hình thì rất dễ sai.",
      },
    ],
  },
  {
    id: "devops-senior-06",
    level: "senior",
    section: "Scaling & độ tin cậy",
    topics: ["troubleshooting", "crashloopbackoff", "pending", "kubectl"],
    question: "Trình bày quy trình debug có hệ thống khi pod gặp các trạng thái: Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled, và Running nhưng service không nhận được request.",
    answer: "Pending: kubectl describe pod xem Events (thiếu tài nguyên, không thỏa affinity hay taint, PVC chưa bound). ImagePullBackOff: sai tên hay tag, thiếu quyền pull (imagePullSecrets), registry không truy cập được. CrashLoopBackOff: xem log của lần chạy trước (kubectl logs --previous), exit code, thiếu cấu hình hay secret, liveness probe giết pod quá sớm. OOMKilled: exit code 137 kèm reason OOMKilled, so sánh limit với mức dùng thực tế. Running mà không có traffic: kiểm tra readiness, endpoint của Service (kubectl get endpointslices), selector khớp label, cổng targetPort, NetworkPolicy, và quy tắc ingress.",
    explanation: [
      "Bắt đầu luôn bằng kubectl describe (Events cho biết lý do hệ thống) và kubectl get events --sort-by=.lastTimestamp trong namespace. Phần lớn sự cố có lời giải nằm ngay trong Events.",
      "CrashLoopBackOff có backoff tăng dần (tới 5 phút) giữa các lần restart, nên thời gian sửa xong tới khi pod lên lại có thể lâu. Exit code giúp phân loại: 1 là lỗi ứng dụng, 137 là bị SIGKILL (OOM hay liveness fail), 143 là SIGTERM. Liveness probe có initialDelay quá ngắn với ứng dụng khởi động chậm gây vòng lặp restart. Hãy dùng startupProbe.",
      "Debug mạng từ bên trong cluster: kubectl run một pod tạm có công cụ (netshoot) rồi curl tới Service hay pod IP, nslookup tên service, để phân biệt lỗi DNS, lỗi Service (không có endpoint), lỗi NetworkPolicy hay lỗi ứng dụng. kubectl port-forward để kiểm tra ứng dụng trực tiếp, bỏ qua các lớp mạng.",
    ],
    example: String.raw`kubectl describe pod api-7d9f8-x2k
kubectl logs api-7d9f8-x2k --previous
kubectl get pod api-7d9f8-x2k -o jsonpath='{.status.containerStatuses[0].lastState}'
kubectl get endpointslices -l kubernetes.io/service-name=api
kubectl run tmp --rm -it --image=nicolaka/netshoot -- curl -sv http://api.shop:8080/ready
kubectl debug -it api-7d9f8-x2k --image=busybox --target=api`,
    followUps: [
      {
        question: "Pod chạy bình thường ở staging nhưng CrashLoopBackOff ở production, nghi ngờ điều gì trước?",
        answer: "Khác biệt về cấu hình và môi trường: ConfigMap hay Secret thiếu hoặc khác giá trị, quyền truy cập (IAM, NetworkPolicy chặn tới DB), giới hạn tài nguyên khác (limit thấp hơn gây OOM), hay dữ liệu thực tế gây lỗi lúc khởi động (migration). Log của lần chạy trước thường chỉ ra ngay.",
      },
      {
        question: "Service có endpoint nhưng request vẫn timeout, kiểm tra gì tiếp?",
        answer: "targetPort có đúng cổng ứng dụng đang lắng nghe không, ứng dụng có bind 0.0.0.0 hay chỉ 127.0.0.1, NetworkPolicy có cho phép từ namespace nguồn không, và gọi thẳng pod IP để loại trừ tầng Service. Sau đó kiểm tra ứng dụng có thực sự xử lý được request không (thread pool đầy, deadlock).",
      },
      {
        question: "Ephemeral container (kubectl debug) giúp gì?",
        answer: "Gắn một container tạm có đầy đủ công cụ vào pod đang chạy, cùng network namespace và (với --target) process namespace của container mục tiêu, nên xem được process, kết nối mạng, file mà không cần image ứng dụng có shell và không phải restart pod.",
      },
    ],
  },

  // ---------- 4. CI/CD ----------
  {
    id: "devops-middle-10",
    level: "middle",
    section: "CI/CD",
    topics: ["pipeline-design", "fast-feedback", "caching", "artifacts"],
    question: "Thiết kế pipeline CI/CD cho một service backend: gồm những giai đoạn nào, sắp xếp ra sao để phản hồi nhanh, và nguyên tắc 'build một lần, deploy nhiều lần' áp dụng thế nào?",
    answer: "Giai đoạn điển hình: kiểm tra nhanh (format, lint, unit test, quét bí mật) để phản hồi trong vài phút, rồi build artifact hay image, integration test và contract test, quét bảo mật, push artifact có version bất biến, deploy staging kèm smoke test, rồi deploy production theo chiến lược an toàn (canary) kèm kiểm tra tự động. Sắp xếp để việc rẻ và hay thất bại chạy trước, chạy song song khi có thể, cache dependency. Cùng một artifact được promote qua các môi trường, chỉ cấu hình thay đổi.",
    explanation: [
      "Thời gian phản hồi quyết định hành vi của team: pipeline 40 phút khiến mọi người gộp nhiều thay đổi vào một PR lớn và chuyển sang việc khác trong lúc chờ, rồi quên. Mục tiêu thường là dưới 10 phút cho phản hồi chính. Đo thời gian từng bước và tối ưu bước chậm nhất (cache, chạy song song, chỉ test phần bị ảnh hưởng).",
      "Test chập chờn (flaky) phá hủy niềm tin vào pipeline: mọi người bấm chạy lại cho tới khi xanh và bỏ qua lỗi thật. Hãy cách ly test chập chờn ngay khi phát hiện, theo dõi tỉ lệ flaky, và sửa có thời hạn.",
      "Pipeline cũng là code: định nghĩa trong repo, được review, có template dùng chung cho các service để tiêu chuẩn (quét bảo mật, ký image) được áp dụng đồng nhất mà mỗi team không phải tự làm lại.",
    ],
    followUps: [
      {
        question: "Smoke test sau khi deploy nên kiểm tra những gì?",
        answer: "Vài luồng quan trọng nhất, chạy nhanh: health endpoint, đăng nhập, một thao tác đọc và một thao tác ghi trên dữ liệu test, kết nối được tới các dependency chính. Thất bại thì tự động rollback. Không thay thế bộ test đầy đủ mà là chốt chặn cuối.",
      },
      {
        question: "Có nên chạy toàn bộ test suite cho mỗi commit không?",
        answer: "Unit test và test nhanh thì có. Test chậm (end-to-end, hiệu năng) có thể chạy theo lịch, trước khi merge vào nhánh chính, hay chỉ khi phần liên quan thay đổi. Quan trọng là có lớp bảo vệ trước production, và phản hồi nhanh cho lập trình viên.",
      },
      {
        question: "Làm sao giảm thời gian pipeline của một dự án lớn?",
        answer: "Đo trước để biết bước nào chậm, cache dependency và kết quả build, chạy test song song theo shard, chỉ build và test phần bị ảnh hưởng (affected), dùng runner mạnh hơn cho bước nặng, và dời các kiểm tra chậm, ít khi lỗi ra khỏi đường chính.",
      },
    ],
  },
  {
    id: "devops-middle-11",
    level: "middle",
    section: "CI/CD",
    topics: ["deployment-strategies", "blue-green", "canary", "rolling"],
    question: "So sánh các chiến lược deploy: rolling update, blue-green, canary, và shadow (dark launch). Mỗi cách có chi phí, tốc độ rollback và mức giảm rủi ro thế nào?",
    answer: "Rolling: thay dần từng phần, không tốn thêm hạ tầng nhiều, nhưng rollback cũng phải chạy lại từng bước, và hai phiên bản cùng phục vụ trong lúc chuyển. Blue-green: dựng đầy đủ môi trường mới song song rồi chuyển toàn bộ traffic một lần, rollback tức thì bằng chuyển ngược, nhưng tốn gấp đôi tài nguyên lúc chuyển và mọi người dùng cùng nhận phiên bản mới một lúc. Canary: đưa một phần nhỏ traffic sang phiên bản mới, đo các chỉ số, tăng dần, nên giới hạn ảnh hưởng của lỗi tốt nhất. Shadow: sao chép traffic thật sang phiên bản mới mà không trả kết quả cho người dùng, dùng để kiểm tra hiệu năng và tính đúng.",
    explanation: [
      "Mọi chiến lược đều phải giải quyết cùng một vấn đề: database và message dùng chung giữa phiên bản cũ và mới. Blue-green không làm rollback database được, nên schema phải tương thích cả hai phiên bản (expand-contract).",
      "Canary chỉ hiệu quả khi có metric để so sánh và quyết định tự động (tỉ lệ lỗi, latency, chỉ số nghiệp vụ giữa canary và baseline). Không có phân tích tự động thì canary chỉ là rolling update chậm hơn. Công cụ: Argo Rollouts, Flagger, hay chia traffic theo trọng số của service mesh và Gateway API.",
      "Shadow traffic với thao tác ghi rất nguy hiểm: phiên bản shadow ghi vào database hay gọi cổng thanh toán là thực hiện giao dịch hai lần. Chỉ shadow thao tác đọc, hoặc cô lập hoàn toàn các side effect (dùng database riêng, giả lập dịch vụ ngoài).",
    ],
    followUps: [
      {
        question: "Canary theo tỉ lệ traffic khác canary theo nhóm người dùng thế nào?",
        answer: "Theo tỉ lệ thì mỗi request được chia ngẫu nhiên, nên một người dùng có thể nhảy qua lại giữa hai phiên bản (gây trải nghiệm không nhất quán). Theo nhóm (nhân viên nội bộ trước, rồi 5% người dùng cố định theo hash id) cho trải nghiệm ổn định và dễ phân tích hơn.",
      },
      {
        question: "Feature flag và canary deploy khác nhau thế nào?",
        answer: "Canary kiểm soát phiên bản code nào đang chạy (ở tầng hạ tầng). Feature flag kiểm soát tính năng nào được bật trong cùng một phiên bản code (ở tầng ứng dụng), có thể bật tắt theo người dùng mà không cần deploy. Thường dùng cả hai: canary để giảm rủi ro kỹ thuật, flag để giảm rủi ro sản phẩm.",
      },
      {
        question: "Deploy vào chiều thứ Sáu có thực sự là vấn đề không?",
        answer: "Rủi ro nằm ở chỗ ít người theo dõi khi có sự cố, chứ không phải ở ngày trong tuần. Nếu deploy nhỏ, tự động, có canary và rollback tự động, có người trực, thì rủi ro thấp. Nếu deploy lớn và thủ công thì nên tránh thời điểm thiếu người.",
      },
    ],
  },
  {
    id: "devops-middle-12",
    level: "middle",
    section: "CI/CD",
    topics: ["database-migrations", "deployment", "kubernetes-jobs"],
    question: "Migration database nên chạy ở đâu trong quy trình deploy: lúc ứng dụng khởi động, Kubernetes Job trước deploy, hay một bước riêng trong pipeline? Phân tích rủi ro của từng cách.",
    answer: "Chạy lúc ứng dụng khởi động: đơn giản nhưng nhiều replica cùng chạy migration (cần khóa), migration lâu làm pod quá hạn probe và bị restart, và ứng dụng cần quyền DDL (quyền rộng hơn cần thiết). Job hay bước riêng trước deploy: chạy một lần, với user có quyền DDL riêng, có log rõ ràng, thất bại thì dừng deploy. Thường là cách tốt hơn. Dù chạy ở đâu, migration phải tương thích ngược với phiên bản ứng dụng đang chạy, vì trong lúc rolling update cả hai phiên bản cùng hoạt động.",
    explanation: [
      "Thứ tự an toàn: chạy migration 'expand' (thêm cột hay bảng, tương thích với code cũ) trước khi deploy code mới. Migration 'contract' (xóa cột cũ) chạy ở một lần deploy sau, khi không còn code nào dùng tới. Migration phá vỡ chạy chung với deploy code là nguyên nhân phổ biến của sự cố lúc release.",
      "Migration trên bảng lớn có thể giữ khóa lâu và chặn ứng dụng đang chạy. Đặt lock_timeout và statement_timeout, dùng thao tác online (CREATE INDEX CONCURRENTLY), backfill theo lô bằng job riêng thay vì trong migration.",
      "Công cụ (Flyway, Liquibase, golang-migrate, Atlas) giữ bảng lịch sử migration và tự khóa để tránh chạy đồng thời. Nếu migration thất bại giữa chừng (PostgreSQL có DDL trong transaction, MySQL thì không), cần quy trình xử lý thủ công rõ ràng, vì bảng lịch sử có thể ở trạng thái 'dirty'.",
    ],
    followUps: [
      {
        question: "Migration có nên có kịch bản 'down' để rollback không?",
        answer: "Viết được thì tốt cho môi trường dev, nhưng ở production rollback bằng migration down thường nguy hiểm (mất dữ liệu đã ghi vào cột mới). Chiến lược an toàn hơn là migration luôn tương thích ngược, nên rollback code không cần rollback schema, và sửa lỗi bằng migration tiến tới.",
      },
      {
        question: "Kiểm tra trước một migration có khóa bảng lâu hay không bằng cách nào?",
        answer: "Chạy trên bản sao dữ liệu cỡ production và đo thời gian, dùng linter migration (squawk cho PostgreSQL, các rule của Atlas) phát hiện thao tác nguy hiểm, và review bắt buộc cho migration chạm bảng lớn.",
      },
      {
        question: "Helm hook hay Argo CD sync wave hỗ trợ chạy migration thế nào?",
        answer: "Cho phép đánh dấu Job migration chạy trước các tài nguyên khác (pre-upgrade hook, sync wave âm), và chỉ tiếp tục deploy khi Job thành công. Cần đặt chính sách xóa Job cũ và xử lý khi Job thất bại để không chặn deploy mãi.",
      },
    ],
  },
  {
    id: "devops-middle-13",
    level: "middle",
    section: "CI/CD",
    topics: ["trunk-based-development", "gitflow", "feature-flags", "branching"],
    question: "So sánh trunk-based development với Gitflow (nhánh tính năng dài ngày). Vì sao continuous delivery gần như đòi hỏi trunk-based, và feature flag hỗ trợ việc này thế nào?",
    answer: "Trunk-based: mọi người merge các thay đổi nhỏ vào nhánh chính ít nhất mỗi ngày, nhánh chính luôn deploy được. Gitflow: nhánh tính năng sống lâu, nhánh develop và release riêng. Nhánh sống lâu dẫn tới merge lớn, xung đột, và tích hợp muộn, nên lỗi tích hợp phát hiện muộn và release trở thành sự kiện rủi ro. Feature flag cho phép merge code chưa hoàn thiện mà vẫn tắt, nên tích hợp liên tục mà không phải phát hành tính năng dở.",
    explanation: [
      "Nghiên cứu của DORA cho thấy các team hiệu quả cao có nhánh sống ngắn (dưới một ngày) và ít nhánh đang mở. PR nhỏ được review nhanh và kỹ hơn, rollback dễ hơn, và xung đột hiếm hơn.",
      "Kỹ thuật để làm việc lớn theo trunk-based: chia tính năng thành các bước nhỏ deploy được, branch by abstraction (thêm lớp trừu tượng rồi thay implementation dần), feature flag để ẩn phần chưa xong, và expand-contract cho thay đổi dữ liệu.",
      "Gitflow vẫn hợp lý với phần mềm phát hành theo phiên bản và phải hỗ trợ nhiều phiên bản cùng lúc (ứng dụng desktop, thư viện, firmware). Với dịch vụ web deploy liên tục, nó thêm nghi thức mà không thêm giá trị.",
    ],
    followUps: [
      {
        question: "Feature flag tích tụ lâu ngày gây ra vấn đề gì?",
        answer: "Code đầy nhánh điều kiện khó đọc, số tổ hợp trạng thái không được test tăng nhanh, và flag cũ có thể bị bật nhầm. Mỗi release flag nên có chủ sở hữu và ngày hết hạn, và việc xóa flag được tính là một phần của việc hoàn thành tính năng.",
      },
      {
        question: "Làm sao review code hiệu quả khi PR nhỏ và nhiều?",
        answer: "Đặt kỳ vọng thời gian review ngắn (vài giờ), tự động hóa phần kiểm tra cơ học (format, lint, test), review tập trung vào thiết kế và rủi ro, và mô tả PR rõ mục đích cùng cách kiểm chứng. Pair hay mob programming có thể thay một phần review cho thay đổi phức tạp.",
      },
      {
        question: "Nhánh chính bị hỏng (build đỏ) thì xử lý thế nào trong trunk-based?",
        answer: "Ưu tiên cao nhất là đưa nhánh chính về xanh: revert ngay commit gây lỗi thay vì cố sửa tiến khi chưa rõ nguyên nhân. Merge queue (kiểm tra PR trên nền nhánh chính mới nhất trước khi merge) giúp ngăn tình trạng này.",
      },
    ],
  },
  {
    id: "devops-senior-07",
    level: "senior",
    section: "CI/CD",
    topics: ["gitops", "argocd", "flux", "drift"],
    question: "GitOps là gì? So sánh mô hình pull (Argo CD, Flux) với mô hình push (pipeline gọi kubectl), và cách xử lý promotion giữa các môi trường, bí mật, và drift trong GitOps.",
    answer: "GitOps lấy Git làm nguồn sự thật cho trạng thái mong muốn của hạ tầng và ứng dụng. Một agent trong cluster liên tục đồng bộ cluster theo Git (pull), phát hiện và sửa drift. So với push, pull không cần cấp quyền cluster cho CI, mọi thay đổi có lịch sử và review qua Git, rollback bằng git revert, và cluster tự phục hồi khi bị sửa tay. Promotion là thay đổi phiên bản image trong thư mục hay nhánh của môi trường tiếp theo qua PR. Bí mật được lưu dạng tham chiếu (External Secrets) hay đã mã hóa (SOPS, Sealed Secrets).",
    explanation: [
      "Luồng điển hình: CI build image, push, rồi tạo commit cập nhật tag hay digest trong repo cấu hình (thủ công qua PR hoặc tự động bằng Argo CD Image Updater hay Flux image automation). Argo CD thấy Git thay đổi và áp dụng. CI không bao giờ chạm trực tiếp tới cluster.",
      "Drift: ai đó kubectl edit trực tiếp trên production. Argo CD báo OutOfSync, và với self-heal bật thì tự đưa về trạng thái trong Git. Điều này buộc mọi thay đổi đi qua Git, nhưng cũng có nghĩa là thay đổi khẩn cấp phải được commit, nếu không sẽ bị ghi đè.",
      "Cấu trúc repo: tách repo mã nguồn và repo cấu hình (để lịch sử deploy không lẫn với lịch sử code), dùng Kustomize overlay hay Helm values theo môi trường, và ApplicationSet để quản lý nhiều cluster. Tránh dùng nhánh Git cho từng môi trường, vì việc merge giữa các nhánh môi trường dễ gây sai lệch khó theo dõi.",
    ],
    followUps: [
      {
        question: "GitOps xử lý thứ tự phụ thuộc (CRD trước, migration trước ứng dụng) thế nào?",
        answer: "Argo CD có sync wave và hook để sắp thứ tự áp dụng tài nguyên, Flux có dependsOn giữa các Kustomization. CRD thường được quản lý trong một Application riêng đồng bộ trước các ứng dụng dùng nó.",
      },
      {
        question: "Rollback trong GitOps làm thế nào cho nhanh khi có sự cố?",
        answer: "Revert commit trong repo cấu hình và để agent đồng bộ, thường chỉ mất vài phút. Có thể tạm tắt auto-sync và rollback ngay trên giao diện Argo CD trong tình huống khẩn cấp, nhưng phải cập nhật lại Git ngay sau đó để tránh bị ghi đè.",
      },
      {
        question: "Argo CD có rủi ro bảo mật gì?",
        answer: "Argo CD thường có quyền rất rộng trên nhiều cluster, nên chiếm được Argo CD (hay quyền ghi vào repo cấu hình) là chiếm được mọi cluster. Cần SSO và RBAC chặt cho Argo CD, bảo vệ nhánh của repo cấu hình bằng review bắt buộc, và giới hạn mỗi Application chỉ được tạo tài nguyên trong namespace của nó (AppProject).",
      },
    ],
  },
  {
    id: "devops-senior-08",
    level: "senior",
    section: "CI/CD",
    topics: ["monorepo", "polyrepo", "build-cache", "affected-builds"],
    question: "Monorepo và polyrepo ảnh hưởng thế nào tới CI/CD? Với monorepo lớn, làm sao giữ pipeline nhanh (build theo phần bị ảnh hưởng, remote cache) và quyền sở hữu rõ ràng?",
    answer: "Monorepo: thay đổi xuyên nhiều service trong một commit, dùng chung công cụ và phiên bản dependency, refactor toàn cục dễ, nhưng CI phải biết chỉ build và test phần bị ảnh hưởng, nếu không thì chạy lại mọi thứ cho mỗi thay đổi. Polyrepo: mỗi repo độc lập, pipeline đơn giản, nhưng thay đổi xuyên repo phải phối hợp, và phiên bản dependency phân mảnh. Monorepo lớn cần công cụ build hiểu đồ thị phụ thuộc (Bazel, Nx, Turborepo, Pants) cùng remote cache, CODEOWNERS cho quyền sở hữu, và pipeline phát hiện phạm vi thay đổi.",
    explanation: [
      "Build theo phần bị ảnh hưởng: từ danh sách file thay đổi, công cụ tính các target phụ thuộc vào chúng và chỉ chạy những target đó. Thay đổi trong thư viện dùng chung kích hoạt test của mọi service dùng nó, đó là ưu điểm (bắt lỗi ngay) nhưng cũng là chi phí.",
      "Remote cache: kết quả build và test được lưu theo hash của input. Máy khác hay lần chạy CI khác có cùng input dùng lại kết quả thay vì chạy lại. Bazel và các công cụ tương tự yêu cầu build tất định (hermetic) để cache an toàn.",
      "Deploy trong monorepo vẫn nên độc lập theo service: mỗi service có pipeline deploy riêng được kích hoạt khi phần của nó thay đổi. Monorepo không có nghĩa là deploy tất cả cùng lúc.",
    ],
    followUps: [
      {
        question: "CODEOWNERS giúp gì trong monorepo?",
        answer: "Gán team chịu trách nhiệm cho từng thư mục. PR chạm vào thư mục nào tự động yêu cầu review từ team đó. Như vậy quyền sở hữu vẫn rõ ràng dù mọi code nằm chung một repo, và thay đổi xuyên team không bị merge mà không ai biết.",
      },
      {
        question: "Vì sao build cần tất định (hermetic) để dùng remote cache?",
        answer: "Nếu kết quả build phụ thuộc vào thứ không nằm trong input được hash (thời gian, biến môi trường, phiên bản công cụ trên máy), cache có thể trả về kết quả sai cho một input 'giống nhau'. Build tất định đảm bảo cùng input luôn cho cùng output.",
      },
      {
        question: "Khi nào polyrepo phù hợp hơn?",
        answer: "Khi các service thực sự độc lập, dùng ngôn ngữ và công cụ khác nhau, do các tổ chức khác nhau sở hữu (open source, đối tác), hay khi chưa có năng lực đầu tư công cụ build cho monorepo lớn. Nhiều tổ chức dùng kết hợp: monorepo cho một nhóm sản phẩm, repo riêng cho phần khác.",
      },
    ],
  },

  // ---------- 5. IaC & môi trường ----------
  {
    id: "devops-middle-14",
    level: "middle",
    section: "IaC & môi trường",
    topics: ["terraform", "infrastructure-as-code", "plan-apply"],
    question: "Infrastructure as Code (Terraform, OpenTofu) hoạt động thế nào: khai báo, state, plan và apply? Vì sao 'click tay trên console' là rủi ro dài hạn?",
    answer: "Bạn khai báo hạ tầng mong muốn trong code. Terraform so sánh nó với state (bản ghi những gì Terraform đã tạo và thuộc tính của chúng) và với thực tế trên cloud, rồi tạo plan (tạo, sửa, xóa gì). Apply thực hiện plan và cập nhật state. Click tay tạo ra hạ tầng không có lịch sử, không review được, không tái tạo được (dựng môi trường mới hay khôi phục sau thảm họa), và lệch dần giữa các môi trường.",
    explanation: [
      "Plan là bước quan trọng nhất để review: đọc kỹ những gì sẽ bị xóa hay thay thế (destroy and recreate). Một thay đổi tưởng nhỏ (đổi tên hay một thuộc tính không sửa được tại chỗ) có thể khiến Terraform xóa rồi tạo lại database. Pipeline nên hiển thị plan trong PR và yêu cầu phê duyệt trước khi apply.",
      "Drift: ai đó sửa tay trên console, và lần plan sau Terraform sẽ đòi đưa về giá trị trong code (ghi đè thay đổi tay) hoặc báo khác biệt. Chạy plan định kỳ để phát hiện drift, và quy định mọi thay đổi phải qua code.",
      "Bảo vệ tài nguyên quan trọng: lifecycle prevent_destroy cho database hay bucket dữ liệu, deletion protection ở phía cloud, và tách tài nguyên có trạng thái ra state riêng để giảm phạm vi ảnh hưởng của một lần apply sai.",
    ],
    followUps: [
      {
        question: "Module Terraform nên được thiết kế thế nào?",
        answer: "Đóng gói một khối hạ tầng có ý nghĩa (service có database, cache, IAM) với input tối thiểu và giá trị mặc định an toàn, được version để các môi trường nâng cấp theo nhịp riêng. Tránh module 'bọc' một tài nguyên duy nhất mà không thêm giá trị, và tránh module khổng lồ chứa mọi thứ.",
      },
      {
        question: "Terraform với Pulumi hay CDK khác nhau thế nào?",
        answer: "Terraform dùng ngôn ngữ khai báo HCL, hạn chế logic nhưng dễ đọc và dễ review. Pulumi và CDK dùng ngôn ngữ lập trình thông thường, linh hoạt hơn (vòng lặp, kiểm thử, trừu tượng hóa) nhưng dễ viết quá phức tạp. Cả hai đều có state và plan. Chọn theo kỹ năng của đội ngũ.",
      },
      {
        question: "Kubernetes manifest có nên quản lý bằng Terraform không?",
        answer: "Có thể, nhưng thường tách vai trò: Terraform dựng hạ tầng nền (cluster, mạng, database managed, IAM), còn ứng dụng trên cluster được quản lý bằng GitOps (Argo CD, Flux) vì chúng thay đổi thường xuyên và cần quy trình deploy riêng.",
      },
    ],
  },
  {
    id: "devops-middle-15",
    level: "middle",
    section: "IaC & môi trường",
    topics: ["twelve-factor", "configuration", "environment-parity"],
    question: "Những nguyên tắc nào của 12-factor app vẫn quan trọng với service hiện đại? Vì sao sự khác biệt giữa dev, staging và production gây ra lỗi chỉ xuất hiện trên production, và làm sao thu hẹp nó?",
    answer: "Những nguyên tắc còn rất giá trị: cấu hình qua môi trường (không hardcode theo môi trường trong code), một codebase được build thành artifact dùng cho mọi môi trường, process stateless, log ra stdout, khởi động nhanh và tắt lịch sự, dependency được khai báo tường minh. Khác biệt giữa các môi trường (phiên bản database, cấu hình mạng, quy mô dữ liệu, feature flag, quyền IAM) là nguồn của lỗi 'chạy tốt ở staging'. Thu hẹp bằng IaC chung cho mọi môi trường, cùng artifact, cùng loại dịch vụ, và dữ liệu test đủ lớn.",
    explanation: [
      "Khác biệt thường gặp: dev dùng SQLite trong khi production dùng PostgreSQL, staging không có replica nên không gặp replication lag, staging có 1.000 bản ghi trong khi production có 100 triệu (query chậm chỉ lộ ra trên production), staging không có WAF hay CDN phía trước, giới hạn timeout khác nhau.",
      "IaC với cùng module cho mọi môi trường, chỉ khác tham số kích thước, đảm bảo cấu trúc giống nhau. Container và Testcontainers giúp dev chạy đúng phiên bản dependency. Feature flag nên có giá trị mặc định giống nhau giữa các môi trường trừ khi có lý do.",
      "Một số khác biệt là không tránh được (quy mô, dữ liệu thật, traffic thật). Vì vậy cần canary, feature flag, và observability tốt trên production, coi production là nơi kiểm chứng cuối cùng một cách có kiểm soát.",
    ],
    followUps: [
      {
        question: "Vì sao không nên có code kiểu if (env == 'production') trong ứng dụng?",
        answer: "Nó tạo ra hành vi chỉ chạy trên production mà không được test ở môi trường khác, và gắn logic với tên môi trường. Thay vào đó, cấu hình hóa từng hành vi cụ thể (bật cache, URL dịch vụ, mức log) để mỗi môi trường đặt giá trị riêng nhưng cùng một đường code.",
      },
      {
        question: "Cấu hình nên được validate lúc nào?",
        answer: "Ngay lúc khởi động: thiếu biến bắt buộc, sai định dạng, giá trị ngoài khoảng hợp lệ thì ứng dụng dừng ngay với thông báo rõ ràng (fail fast), thay vì chạy rồi lỗi ở request đầu tiên dùng tới cấu hình đó.",
      },
      {
        question: "Staging dùng chung cho nhiều team gây vấn đề gì?",
        answer: "Các team deploy chồng lên nhau, dữ liệu test bị sửa lẫn, staging thường xuyên hỏng nên không ai tin kết quả. Môi trường tạm theo PR, hay namespace riêng theo team với dependency dùng chung ổn định, giảm xung đột.",
      },
    ],
  },
  {
    id: "devops-senior-09",
    level: "senior",
    section: "IaC & môi trường",
    topics: ["terraform-state", "locking", "refactoring", "blast-radius"],
    question: "Quản lý Terraform state cho nhiều team và nhiều môi trường: lưu ở đâu, khóa thế nào, chia nhỏ state ra sao để giảm rủi ro, và refactor (đổi tên, tách module) mà không xóa rồi tạo lại tài nguyên thật?",
    answer: "State lưu ở remote backend có mã hóa, versioning và khóa (S3 với lockfile hay DynamoDB, GCS, Terraform Cloud), vì state chứa thông tin nhạy cảm dạng rõ và hai người apply cùng lúc sẽ làm hỏng state. Chia state theo môi trường và theo thành phần (mạng, database, từng service) để một lần apply chỉ ảnh hưởng phạm vi nhỏ và chạy nhanh. Refactor bằng khối moved, import, removed (hay terraform state mv) để Terraform hiểu tài nguyên chỉ đổi địa chỉ trong code, không phải xóa và tạo mới.",
    explanation: [
      "Một state khổng lồ chứa toàn bộ hạ tầng: plan mất hàng chục phút, mọi người phải chờ khóa, một lỗi nhỏ có thể ảnh hưởng tới mọi thứ, và quyền apply nghĩa là quyền với toàn bộ hạ tầng. Chia theo vòng đời và chủ sở hữu, rồi chia sẻ giá trị giữa các state qua output hay data source.",
      "State chứa mật khẩu database, khóa riêng, và các giá trị đánh dấu sensitive dưới dạng rõ. Quyền đọc state phải được kiểm soát chặt như quyền đọc bí mật. Tốt hơn là để secret manager sinh và giữ bí mật, Terraform chỉ tham chiếu tới chúng.",
      "Đổi tên một resource trong code mà không có khối moved thì plan sẽ là xóa cái cũ và tạo cái mới, rất nguy hiểm với database. Luôn đọc plan để chắc rằng refactor cho ra 'no changes' (hay chỉ moved). Khối import (Terraform 1.5 trở lên) đưa tài nguyên tạo tay vào quản lý bằng code một cách có review.",
    ],
    example: String.raw`terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "prod/payments/terraform.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true
  }
}

moved {
  from = aws_db_instance.main
  to   = module.payments_db.aws_db_instance.this
}`,
    followUps: [
      {
        question: "State bị khóa mãi vì một lần apply bị ngắt giữa chừng, xử lý thế nào?",
        answer: "Xác nhận chắc chắn không còn tiến trình nào đang chạy, rồi dùng terraform force-unlock với lock id. Sau đó chạy plan để xem tài nguyên nào đã thay đổi một phần và đưa về trạng thái nhất quán. Không bao giờ sửa tay file state nếu có cách khác.",
      },
      {
        question: "Chạy Terraform trong CI nên được thiết kế thế nào?",
        answer: "PR tự chạy plan và đăng kết quả để review, merge vào nhánh chính mới apply với plan đã duyệt, mỗi state có danh tính IAM riêng với quyền tối thiểu (lấy qua OIDC), và có kiểm tra chính sách (tflint, Checkov, OPA) chặn cấu hình nguy hiểm như bucket công khai.",
      },
      {
        question: "Phát hiện drift định kỳ có ích gì?",
        answer: "Phát hiện thay đổi tay hay thay đổi do hệ thống khác (autoscaling, sự cố, kẻ tấn công) trước khi chúng bị ghi đè hay gây bất ngờ ở lần apply sau. Chạy plan theo lịch và cảnh báo khi có khác biệt.",
      },
    ],
  },

  // ---------- 6. Observability & chi phí ----------
  {
    id: "devops-middle-16",
    level: "middle",
    section: "Observability & chi phí",
    topics: ["logging", "kubernetes", "fluent-bit", "log-pipeline"],
    question: "Thu thập log trong Kubernetes hoạt động thế nào? Vì sao ứng dụng nên log ra stdout, và pipeline log (agent, buffer, backend) cần được thiết kế để không mất log hay làm sập hệ thống khi lưu lượng tăng?",
    answer: "Container log ra stdout và stderr, container runtime ghi vào file trên node (/var/log/pods), một agent chạy dạng DaemonSet (Fluent Bit, Vector, OpenTelemetry Collector) đọc các file đó, gắn metadata Kubernetes (namespace, pod, label), rồi gửi tới backend (Loki, Elasticsearch, dịch vụ cloud). Log ra stdout giúp ứng dụng không phải quản lý file, xoay vòng hay kết nối tới backend. Pipeline cần buffer có giới hạn, backpressure, lấy mẫu hay lọc log ồn, và giới hạn theo nguồn để một service log quá nhiều không làm nghẽn cả cluster.",
    explanation: [
      "Kubelet xoay vòng file log của container theo kích thước. Nếu ứng dụng log quá nhanh, file bị xoay trước khi agent kịp đọc và log bị mất. Một service bị lỗi log stack trace trong vòng lặp có thể tạo hàng GB mỗi phút, làm đầy đĩa node, nghẽn agent, và đội chi phí lưu trữ.",
      "Agent nên có buffer trên đĩa (để không mất log khi backend tạm thời không truy cập được), giới hạn bộ nhớ và CPU, và khi backend chậm thì xử lý có kiểm soát (giảm tốc, bỏ log mức thấp trước). Gửi log trực tiếp từ ứng dụng tới backend qua mạng làm ứng dụng bị chậm hoặc treo khi backend có vấn đề.",
      "Kiểm soát chi phí: log có cấu trúc để lọc và truy vấn hiệu quả, mức log phù hợp trên production (không bật DEBUG mặc định), lấy mẫu cho log khối lượng lớn ít giá trị (access log của health check), thời hạn lưu khác nhau theo loại, và chỉ đánh index các field cần tìm.",
    ],
    followUps: [
      {
        question: "Log nhiều dòng (stack trace Java) bị tách thành nhiều bản ghi, xử lý thế nào?",
        answer: "Cách tốt nhất là log dạng JSON, mỗi bản ghi một dòng, stack trace nằm trong một field. Nếu không sửa được ứng dụng, cấu hình parser multiline ở agent theo mẫu bắt đầu của một bản ghi mới, nhưng cách này mong manh và tốn tài nguyên.",
      },
      {
        question: "Loki khác Elasticsearch thế nào về chi phí và truy vấn?",
        answer: "Loki chỉ đánh index theo label (namespace, app) và lưu nội dung nén trên object storage, nên rẻ hơn nhiều nhưng tìm kiếm toàn văn chậm hơn và cần lọc theo label trước. Elasticsearch đánh index toàn văn, nên tìm kiếm linh hoạt và nhanh nhưng tốn tài nguyên và chi phí hơn đáng kể.",
      },
      {
        question: "Có nên dùng log để tính metric (đếm số lỗi) không?",
        answer: "Được dùng tạm thời, nhưng tốn kém và chậm hơn metric thật. Với chỉ số cần cảnh báo hay theo dõi lâu dài, hãy xuất metric trực tiếp từ ứng dụng (counter, histogram) và dùng log cho chi tiết khi điều tra.",
      },
    ],
  },
  {
    id: "devops-middle-18",
    level: "middle",
    section: "Observability & chi phí",
    topics: ["cost-optimization", "right-sizing", "finops", "kubernetes"],
    question: "Hóa đơn cloud cho cụm Kubernetes tăng nhanh. Bạn phân tích và tối ưu chi phí theo thứ tự nào mà không làm giảm độ tin cậy?",
    answer: "Đo trước: phân bổ chi phí theo namespace, team, service (Kubecost, OpenCost, tag của cloud) để biết tiền đi đâu. Rồi xử lý theo đòn bẩy lớn nhất: right-size request theo sử dụng thực tế, bỏ tài nguyên không dùng (môi trường quên tắt, volume và load balancer mồ côi, image và snapshot cũ), autoscaling và tắt môi trường không phải production ngoài giờ, spot cho workload chịu được gián đoạn, cam kết dài hạn (savings plan) cho tải nền ổn định, và giảm phí truyền dữ liệu (giữa zone, qua NAT gateway).",
    explanation: [
      "Request thường bị đặt cao 'cho chắc', nên cluster dùng 20–30% CPU thực tế nhưng trả tiền cho 100% request. Dùng khuyến nghị của VPA hay số liệu p95 trong vài tuần để đặt lại, theo dõi sau khi đổi, và làm dần từng service.",
      "Chi phí ẩn thường bị bỏ qua: NAT gateway tính phí theo GB đi qua (gọi S3 hay registry qua NAT thay vì VPC endpoint), traffic giữa các zone của service nói chuyện nhiều, chi phí lưu log và metric cardinality cao có thể vượt chi phí compute.",
      "Giữ độ tin cậy: không cắt dư địa của service quan trọng, giữ đủ replica và phân tán theo zone, spot chỉ cho workload phù hợp, và theo dõi SLO song song với chi phí. Tối ưu chi phí là quá trình liên tục với chủ sở hữu rõ ràng, không phải một dự án một lần.",
    ],
    followUps: [
      {
        question: "Làm sao khiến các team tự quan tâm tới chi phí của họ?",
        answer: "Cho họ thấy chi phí của chính mình (showback theo namespace hay service hằng tuần), gắn với đơn vị nghiệp vụ (chi phí mỗi đơn hàng, mỗi người dùng), đặt ngân sách và cảnh báo, và đưa chi phí vào thảo luận thiết kế như một yêu cầu phi chức năng.",
      },
      {
        question: "Môi trường preview theo PR có thể làm chi phí tăng thế nào và kiểm soát ra sao?",
        answer: "Mỗi PR một môi trường với database và service riêng nhân chi phí theo số PR đang mở. Kiểm soát bằng tự động xóa khi PR đóng hay sau thời gian không hoạt động, dùng spot và tài nguyên nhỏ, scale về 0 khi không dùng, và dùng chung các dependency nặng.",
      },
      {
        question: "Savings plan hay reserved instance có rủi ro gì?",
        answer: "Cam kết trả tiền cho một mức sử dụng trong 1–3 năm. Nếu kiến trúc thay đổi (chuyển sang loại instance khác, giảm quy mô) thì vẫn phải trả cho phần đã cam kết. Chỉ cam kết cho phần tải nền ổn định đã đo được, và ưu tiên loại cam kết linh hoạt.",
      },
    ],
  },
  {
    id: "devops-senior-10",
    level: "senior",
    section: "Observability & chi phí",
    topics: ["load-testing", "capacity-planning", "performance-testing"],
    question: "Trước một sự kiện lớn (flash sale gấp 10 lần tải bình thường), bạn lập kế hoạch dung lượng và chạy load test thế nào để có kết quả đáng tin cậy?",
    answer: "Xác định mục tiêu từ dữ liệu: tải dự kiến theo từng endpoint (không chỉ tổng request mỗi giây), tỉ lệ đọc ghi, mẫu tăng đột biến, và SLO cần giữ. Dựng kịch bản test mô phỏng hành vi người dùng thực (luồng duyệt, thêm giỏ, thanh toán với tỉ lệ thực tế), chạy trên môi trường có cấu hình giống production (hay chính production với lưu lượng được đánh dấu), tăng tải dần để tìm điểm gãy và nút cổ chai, sửa, rồi chạy lại. Kết quả là con số dung lượng, danh sách nút cổ chai, và kế hoạch scale trước cùng giảm tải khi cần.",
    explanation: [
      "Lỗi phổ biến của load test: chỉ đánh một endpoint với cùng một tham số (mọi thứ nằm trong cache nên kết quả đẹp giả tạo), máy tạo tải tự nó là nút cổ chai, test trên môi trường nhỏ hơn rồi nhân tuyến tính, bỏ qua dependency bên ngoài (cổng thanh toán có giới hạn riêng), và không đo từ góc nhìn người dùng (latency p99, tỉ lệ lỗi).",
      "Tìm nút cổ chai bằng cách theo dõi đồng thời mọi tầng trong lúc tăng tải: CPU và bộ nhớ của từng service, connection pool, độ dài hàng đợi, latency và khóa của database, giới hạn của cache, lag của consumer. Điểm gãy thường nằm ở tài nguyên dùng chung (database, một service phụ thuộc) chứ không ở tầng được scale ngang.",
      "Chuẩn bị ngoài hạ tầng: scale trước (không chờ autoscale), làm ấm cache, tăng quota cloud cần thiết, hỏi bên thứ ba về giới hạn của họ, chuẩn bị feature flag tắt tính năng phụ và cơ chế xếp hàng ảo (waiting room), có người trực và runbook cho các kịch bản đã thấy trong test.",
    ],
    followUps: [
      {
        question: "Load test trên production có an toàn không?",
        answer: "Có thể làm an toàn với chuẩn bị kỹ: lưu lượng test được đánh dấu bằng header và đi qua dữ liệu test riêng, không gọi dịch vụ ngoài thật (giả lập cổng thanh toán), tăng tải dần có nút dừng, chạy vào giờ thấp điểm, và thông báo cho các bên liên quan. Đây là cách duy nhất để kiểm tra đúng hạ tầng thật.",
      },
      {
        question: "Open model và closed model trong load test khác nhau thế nào?",
        answer: "Closed model: số người dùng ảo cố định, mỗi người gửi request tiếp theo sau khi nhận phản hồi, nên khi hệ thống chậm thì tải tự giảm và che giấu vấn đề. Open model: request tới theo tốc độ cố định bất kể phản hồi, giống lưu lượng thật từ internet và làm lộ ra hành vi khi quá tải. Với dịch vụ công khai, open model thực tế hơn.",
      },
      {
        question: "Waiting room (xếp hàng ảo) hoạt động thế nào?",
        answer: "Khi lưu lượng vượt mức hệ thống chịu được, người dùng mới được đưa vào hàng đợi ở biên (CDN hay edge) với token có thứ tự, và được cho vào dần theo tốc độ hệ thống xử lý được. Trải nghiệm là chờ có thông báo thay vì gặp lỗi, và hệ thống phía sau không bị quá tải.",
      },
    ],
  },
  {
    id: "devops-senior-11",
    level: "senior",
    section: "Observability & chi phí",
    topics: ["disaster-recovery", "velero", "etcd-backup", "multi-cluster"],
    question: "Thiết kế khả năng phục hồi sau thảm họa cho workload trên Kubernetes: mất một cluster thì dựng lại thế nào, backup những gì, và mục tiêu RTO/RPO đạt được ra sao?",
    answer: "Tách hai phần: cấu hình (manifest, Helm, cấu hình cluster) và dữ liệu (database, volume, object storage). Cấu hình nằm trong Git và IaC, nên cluster mới được dựng lại bằng Terraform rồi GitOps đồng bộ toàn bộ ứng dụng, đạt được trong khoảng thời gian dựng cluster. Dữ liệu cần backup riêng với RPO phù hợp: database managed có PITR và bản sao ở region khác, volume qua snapshot (Velero), object storage có replication. Diễn tập dựng lại cluster định kỳ để đo RTO thực tế.",
    explanation: [
      "GitOps biến việc dựng lại cluster thành một quy trình lặp lại được: cluster mới, cài Argo CD, trỏ tới repo, và các ứng dụng tự xuất hiện. Phần dễ bị quên: bí mật (phải khôi phục được từ secret manager), DNS và chứng chỉ, CRD và operator phải có trước, quyền IAM gắn với cluster mới, và các tài nguyên từng được tạo tay mà không có trong Git.",
      "Velero backup tài nguyên Kubernetes cùng snapshot volume theo lịch, khôi phục sang cluster khác. Backup etcd hữu ích cho cluster tự quản, nhưng khôi phục etcd sang cluster khác phức tạp. Với dịch vụ managed, nên dựa vào Git cộng Velero cho dữ liệu volume.",
      "Mức độ cao hơn: chạy nhiều cluster ở các region (active-passive hay active-active), với dữ liệu được sao chép giữa các region và traffic chuyển qua DNS hay global load balancer. Chi phí và độ phức tạp tăng đáng kể, nên chỉ áp dụng cho dịch vụ có yêu cầu RTO và RPO rất thấp.",
    ],
    followUps: [
      {
        question: "Làm sao biết chắc cluster dựng lại được hoàn toàn từ Git?",
        answer: "Diễn tập thật: định kỳ dựng một cluster mới hoàn toàn từ IaC và GitOps, chạy smoke test, đo thời gian và ghi lại mọi bước thủ công phải làm. Mỗi bước thủ công là một việc cần tự động hóa hay ít nhất là ghi vào runbook.",
      },
      {
        question: "Backup trong cùng tài khoản cloud có đủ an toàn không?",
        answer: "Không, nếu tài khoản bị chiếm hay bị xóa nhầm thì backup mất theo. Lưu bản sao ở tài khoản khác với quyền tách biệt, bật chế độ bất biến (object lock), và kiểm tra khôi phục từ chính bản sao đó.",
      },
      {
        question: "Ứng dụng cần thiết kế gì để failover sang cluster khác dễ dàng?",
        answer: "Stateless, cấu hình theo môi trường không hardcode địa chỉ cluster, kết nối tới dịch vụ dữ liệu qua tên DNS có thể chuyển hướng, chịu được việc khởi động khi cache trống, và xử lý idempotent vì message hay request có thể được xử lý lại sau failover.",
      },
    ],
  },
  {
    id: "devops-senior-12",
    level: "senior",
    section: "Observability & chi phí",
    topics: ["kubernetes-upgrades", "version-skew", "deprecated-apis"],
    question: "Nâng cấp phiên bản Kubernetes cho một cluster production diễn ra thế nào để không gây sự cố? Những rủi ro chính là gì (API bị gỡ, version skew, add-on không tương thích, drain node)?",
    answer: "Đọc changelog và danh sách API bị gỡ, quét manifest và Helm chart tìm API cũ (pluto, kubent), kiểm tra add-on (CNI, ingress controller, CSI driver, operator) có hỗ trợ phiên bản mới. Nâng cấp ở staging trước. Nâng control plane trước, rồi node pool lần lượt (tạo node mới, drain node cũ có tôn trọng PDB). Mỗi lần chỉ nâng một minor version, và theo dõi chỉ số trong suốt quá trình. Kubernetes chỉ hỗ trợ mỗi minor version khoảng 14 tháng, nên phải nâng cấp đều đặn.",
    explanation: [
      "API bị gỡ là nguyên nhân sự cố phổ biến nhất: manifest hay chart dùng phiên bản API cũ đã bị gỡ sẽ không áp dụng được, hoặc tài nguyên không được tạo khi deploy lần sau. Kiểm tra cả các tài nguyên do operator hay công cụ bên ngoài tạo ra, không chỉ repo của bạn.",
      "Version skew policy: control plane phải được nâng trước, kubelet được phép cũ hơn API server tới 3 minor version. Vì vậy node có thể được thay dần sau khi control plane đã lên phiên bản mới.",
      "Drain node gây gián đoạn cho mọi pod trên node đó: các service không có PDB, chỉ có 1 replica, hay không xử lý SIGTERM đúng sẽ có downtime. PDB quá chặt làm drain bị kẹt. Nâng cấp node là bài kiểm tra định kỳ cho độ tin cậy của mọi workload, nên phát hiện ở staging trước khi lên production.",
    ],
    followUps: [
      {
        question: "Vì sao nên nâng cấp đều đặn thay vì để lâu rồi nâng một lần nhiều phiên bản?",
        answer: "Không nhảy cóc được nhiều minor version một lúc với control plane, nên để lâu thì phải nâng nhiều lần liên tiếp với rủi ro cộng dồn và áp lực từ việc phiên bản cũ hết hỗ trợ (hay bị cloud tính phí extended support). Nâng thường xuyên giữ mỗi lần nhỏ và quy trình quen thuộc.",
      },
      {
        question: "Blue-green ở mức cluster (dựng cluster mới rồi chuyển traffic) có ưu điểm gì?",
        answer: "Rollback dễ dàng (chuyển traffic về cluster cũ), có thể nhảy nhiều phiên bản và thay đổi lớn về cấu hình cùng lúc, và kiểm tra cluster mới với một phần traffic trước. Đổi lại cần GitOps và IaC hoàn chỉnh, xử lý dữ liệu có trạng thái, và tốn chi phí chạy song song.",
      },
      {
        question: "Node mới sau khi nâng cấp gây lỗi cho một số pod, điều tra từ đâu?",
        answer: "So sánh khác biệt giữa image node cũ và mới (kernel, container runtime, cgroup v1 hay v2), xem events và log của kubelet, kiểm tra các DaemonSet (CNI, agent) đã chạy đúng trên node mới chưa. Có thể cordon node mới và chuyển workload về node cũ trong lúc điều tra.",
      },
    ],
  },
]);
