/**
 * 10 bộ dữ liệu vụ án của game “Thám tử Toán học”. Chỉ là DỮ LIỆU (không có luật chơi, giao diện hay lưu trữ).
 * Mỗi vụ án có: 5 vị trí câu hỏi (cấu hình lấy câu từ ngân hàng thật), 5 chứng cứ, 3 kết luận (đúng một).
 * Chứng cứ và kết luận chỉ là cốt truyện – KHÔNG chứa câu hỏi toán; câu hỏi toán luôn lấy từ ngân hàng đã duyệt.
 * Muốn thêm/sửa vụ án: chỉ sửa tệp này; bộ máy trong thamtu.ts không cần đổi (validator sẽ báo lỗi nếu dữ liệu sai).
 */
import { PHASES, PROFILE_LEVELS, type CaseCharacter, type CaseData, type Profile } from './thamtu';

type ClueIn = [icon: string, title: string, text: string];
type ConIn = [text: string, summary: string, reason: string];
interface In {
  order: number; id: string; art: string; title: string; subtitle: string; description: string; story: string; location: string;
  characters: [string, string, string][]; objective: string; profile: Profile; tasks: [string, string, string, string, string];
  clues: [ClueIn, ClueIn, ClueIn, ClueIn, ClueIn]; cons: [ConIn, ConIn, ConIn]; correct: 0 | 1 | 2; success: string; hint: string;
}
function mk(i: In): CaseData {
  const characters: CaseCharacter[] = i.characters.map(([name, role, icon], k) => ({ id: `${i.id}-n${k + 1}`, name, role, icon }));
  const questionSlots = i.tasks.map((task, k) => ({ slotId: `${i.id}-q${k + 1}`, phase: PHASES[k], task, levels: [...PROFILE_LEVELS[i.profile][k]], clueId: `${i.id}-c${k + 1}` }));
  const clues = i.clues.map(([icon, title, text], k) => ({ clueId: `${i.id}-c${k + 1}`, order: k + 1, slotId: `${i.id}-q${k + 1}`, title, text, icon }));
  const conclusions = i.cons.map(([text, summary, reason], k) => ({ id: `${i.id}-k${k + 1}`, text, summary, reason, correct: k === i.correct }));
  return {
    caseId: i.id, order: i.order, dataVersion: 1, status: 'ready', title: i.title, subtitle: i.subtitle, description: i.description, story: i.story, location: i.location,
    characters, objective: i.objective, difficultyProfile: i.profile, artKey: i.art, questionSlots, clues, conclusions, correctConclusionId: conclusions[i.correct].id,
    feedback: { success: i.success, hint: i.hint },
  };
}

export const CASES: CaseData[] = [
  mk({
    order: 1, id: 'hop-bien-mat', art: 'archive', title: 'Chiếc hộp biến mất', subtitle: 'Tìm kiếm và đối chiếu dữ kiện', profile: 'easy',
    description: 'Một chiếc hộp bí mật không còn trên kệ của phòng lưu trữ.', location: 'Phòng lưu trữ của Học viện Tri Thức',
    story: 'Sáng nay cô thủ thư mở tủ phòng lưu trữ và thấy ngăn số 3 trống không. Chiếc hộp gỗ nhỏ đựng tài liệu của Học viện đã biến mất! Đội Thám tử Toán học được gọi đến để tìm hiểu chuyện gì đã xảy ra.',
    characters: [['Cô Hoa', 'Thủ thư của Học viện', '📚'], ['Bác Tín', 'Bác bảo vệ', '🔑'], ['Bạn Nam', 'Học sinh trực nhật', '🧒']],
    objective: 'Đối chiếu sổ ghi chép và các dấu vết để biết chiếc hộp đã đi đâu.',
    tasks: ['Tìm giờ cất hộp trong sổ ghi chép', 'Đối chiếu giờ khóa cửa', 'Kiểm tra số chìa khóa', 'Đọc phiếu chuyển đồ', 'Lần theo vệt phấn trên sàn'],
    clues: [
      ['📓', 'Sổ ghi chép', 'Sổ ghi: hộp gỗ được cất vào ngăn số 3 lúc 8 giờ sáng.'],
      ['🪟', 'Cửa chính và cửa sổ', 'Bác Tín khóa cửa chính lúc 9 giờ. Cửa sổ vẫn cài then từ bên trong, không có dấu cạy phá.'],
      ['🗝️', 'Tủ chìa khóa', 'Tất cả chìa khóa còn đủ trong tủ chìa. Bác Tín ghi đầy đủ giờ nhận và trả chìa.'],
      ['📝', 'Phiếu chuyển đồ', 'Có một phiếu: “Chuyển hộp gỗ sang phòng bảo quản để lau chùi – 10 giờ – ký tên: Hoa”.'],
      ['👣', 'Vệt phấn trắng', 'Một vệt phấn nhỏ rơi dọc hành lang, dẫn từ phòng lưu trữ đến phòng bảo quản.'],
    ],
    cons: [
      ['Có kẻ lạ trèo cửa sổ vào lấy hộp.', 'Giả thuyết đột nhập từ bên ngoài', 'Cửa sổ còn cài then từ bên trong và không có dấu cạy phá, nên không ai vào bằng cửa sổ.'],
      ['Cô Hoa đã chuyển hộp sang phòng bảo quản để lau chùi.', 'Hộp được chuyển có phiếu', 'Phiếu chuyển đồ ký tên cô Hoa lúc 10 giờ và vệt phấn dẫn đúng đến phòng bảo quản, khớp với mọi chứng cứ.'],
      ['Bác Tín làm mất chìa nên hộp bị lấy đi.', 'Giả thuyết mất chìa khóa', 'Chìa khóa còn đủ trong tủ và sổ giờ nhận trả chìa đầy đủ, nên không có chuyện mất chìa.'],
    ], correct: 1, success: 'Chiếc hộp không hề bị mất cắp, nó đang nằm an toàn ở phòng bảo quản! Nhờ đối chiếu dữ kiện, Đội Thám tử đã phá án.', hint: 'Hãy xem lại chứng cứ về cửa, chìa khóa và tờ phiếu.',
  }),
  mk({
    order: 2, id: 'day-so-bi-an', art: 'door', title: 'Dãy số bí ẩn', subtitle: 'Phát hiện quy luật và giải mã', profile: 'easy',
    description: 'Một dãy số lạ xuất hiện trên cánh cửa phòng bí mật.', location: 'Hành lang tầng ba của Học viện',
    story: 'Trên cánh cửa phòng bí mật có khắc một dãy số và một ổ khóa nhỏ chờ nhập mật khẩu. Không ai biết số nào là chìa khóa. Muốn mở cửa, Đội Thám tử phải tìm ra quy luật của dãy số.',
    characters: [['Thầy Minh', 'Thầy giữ chìa phòng bí mật', '🧙'], ['Bạn Lan', 'Thám tử nhỏ', '🔍'], ['Cú Mèo Số', 'Linh vật của Học viện', '🦉']],
    objective: 'Tìm quy luật của dãy số để biết số cần nhập vào ổ khóa.',
    tasks: ['Đọc các số đầu của dãy', 'So sánh hai số liền nhau', 'Tìm quy luật', 'Đọc dòng chữ trên ổ khóa', 'Kiểm tra lại kết quả'],
    clues: [
      ['🔢', 'Dãy số trên cửa', 'Trên cửa khắc: 3, 6, 9, 12, … rồi bị mờ không đọc được.'],
      ['📏', 'Khoảng cách giữa các số', 'Hai số liền nhau trong dãy luôn hơn kém nhau cùng một số, đều là 3.'],
      ['📜', 'Mảnh giấy của thầy Minh', 'Thầy viết: “Mỗi số trong dãy bằng số đứng trước nó cộng thêm 3”.'],
      ['🔐', 'Dòng chữ trên ổ khóa', 'Ổ khóa ghi: “Hãy nhập số đứng ngay sau số 12 của dãy”.'],
      ['🦉', 'Lời nhắn của Cú Mèo Số', 'Cú Mèo nhắn: “Đừng nhảy cóc! Chỉ nhập số kế tiếp, không bỏ qua số nào”.'],
    ],
    cons: [
      ['Mật khẩu là 18.', 'Nhảy cóc một số', '18 là số đứng sau 15 nên đã bỏ qua một số; ổ khóa yêu cầu số đứng ngay sau 12.'],
      ['Mật khẩu là 14.', 'Sai quy luật', '14 hơn 12 chỉ 2 đơn vị, không đúng quy luật cộng thêm 3.'],
      ['Mật khẩu là 15.', 'Số kế tiếp của dãy', '12 + 3 = 15, đúng quy luật và là số đứng ngay sau 12, khớp mọi chứng cứ.'],
    ], correct: 2, success: 'Cánh cửa bí mật bật mở! Quy luật cộng thêm 3 đã giúp Đội Thám tử giải mã dãy số.', hint: 'Xem hai số liền nhau hơn kém nhau bao nhiêu.',
  }),
  mk({
    order: 3, id: 'dau-chan-dem', art: 'museum', title: 'Dấu chân trong đêm', subtitle: 'Phân tích và đối chiếu chứng cứ', profile: 'easy',
    description: 'Những dấu vết bất thường xuất hiện ở khu trưng bày của bảo tàng.', location: 'Bảo tàng Thành phố Tri Thức',
    story: 'Sáng nay, nhân viên bảo tàng thấy một lọ hoa đổ vỡ và những dấu chân nhỏ in trên sàn phòng trưng bày. Cửa bảo tàng đóng suốt đêm. Ai hay vật gì đã để lại những dấu chân này?',
    characters: [['Chú Bảo', 'Bảo vệ ca đêm', '🔦'], ['Cô Mai', 'Hướng dẫn viên', '🏛️'], ['Mướp', 'Chú mèo của bảo tàng', '🐱']],
    objective: 'Phân tích dấu chân và nhật ký để biết nguyên nhân lọ hoa bị đổ.',
    tasks: ['Đếm các dấu chân trên sàn', 'So sánh kích thước dấu chân', 'Đối chiếu nhật ký camera', 'Phân tích dấu vết còn lại', 'Tổng hợp các manh mối'],
    clues: [
      ['🐾', 'Dấu chân trên sàn', 'Dấu chân rất nhỏ, tròn, có bốn ngón và không có dấu gót giày.'],
      ['📷', 'Camera cửa chính', 'Camera cửa chính không ghi hình ai ra vào từ lúc đóng cửa đến sáng.'],
      ['🔒', 'Sổ trực đêm', 'Chú Bảo ghi: “Cửa chính và cổng sau đều khóa, không ai vào ban đêm”.'],
      ['🥣', 'Bát ăn của Mướp', 'Bát ăn của chú mèo Mướp để gần phòng trưng bày, trên mép bát còn dính chút nước màu.'],
      ['🐈', 'Sợi lông mềm', 'Cạnh lọ hoa đổ có vài sợi lông mềm màu cam, giống lông của Mướp.'],
    ],
    cons: [
      ['Một người lạ đã lẻn vào bảo tàng ban đêm.', 'Giả thuyết người lạ', 'Camera không ghi ai ra vào và các cửa đều khóa, không có dấu giày người.'],
      ['Một bạn nhỏ đi tham quan lúc nửa đêm.', 'Giả thuyết khách tham quan', 'Bảo tàng đóng cửa ban đêm và không có khách; dấu chân cũng không phải dấu giày.'],
      ['Chú mèo Mướp chạy qua và làm đổ lọ hoa.', 'Dấu chân và lông mèo', 'Dấu chân nhỏ có bốn ngón, lông màu cam cạnh lọ hoa và cửa khóa kín đều khớp với chú mèo trong bảo tàng.'],
    ], correct: 2, success: 'Thủ phạm là chú mèo Mướp tinh nghịch! Không ai bị trách, Đội Thám tử chỉ nhắc cô Mai đặt lọ hoa cao hơn.', hint: 'Hãy xem dấu chân và các cửa ra vào.',
  }),
  mk({
    order: 4, id: 'mat-ma-canh-cua', art: 'vault', title: 'Mật mã cánh cửa', subtitle: 'Giải mã bằng kết quả toán học', profile: 'standard',
    description: 'Muốn vào căn phòng bí mật phải tìm đúng mật mã bốn chữ số.', location: 'Căn phòng bí mật dưới tầng hầm',
    story: 'Cánh cửa tầng hầm có ổ khóa bốn chữ số. Người xây dựng căn phòng để lại năm mẩu giấy, mỗi mẩu tả một chữ số hoặc một đặc điểm của mật mã. Hãy ghép chúng lại để mở cửa!',
    characters: [['Bác thợ khóa Khải', 'Người chế tạo ổ khóa', '🛠️'], ['Bạn Phúc', 'Thám tử trẻ', '🕵️'], ['Robot Chìa', 'Trợ lý của đội', '🤖']],
    objective: 'Ghép các mẩu thông tin để tìm mật mã gồm bốn chữ số.',
    tasks: ['Tìm chữ số thứ nhất', 'Tìm chữ số thứ hai', 'Tìm chữ số thứ ba', 'Tìm chữ số thứ tư', 'Kiểm tra tổng các chữ số'],
    clues: [
      ['1️⃣', 'Mẩu giấy thứ nhất', 'Chữ số đầu tiên là số chẵn nhỏ nhất khác 0, tức là 2.'],
      ['2️⃣', 'Mẩu giấy thứ hai', 'Chữ số thứ hai lớn hơn chữ số đầu tiên 3 đơn vị, tức là 5.'],
      ['3️⃣', 'Mẩu giấy thứ ba', 'Chữ số thứ ba là số 0.'],
      ['4️⃣', 'Mẩu giấy thứ tư', 'Chữ số cuối cùng lớn hơn chữ số thứ hai 3 đơn vị, tức là 8.'],
      ['➕', 'Mẩu giấy thứ năm', 'Tổng bốn chữ số của mật mã bằng 15.'],
    ],
    cons: [
      ['Mật mã là 2580.', 'Hai chữ số cuối bị đổi chỗ', 'Mật mã này có chữ số thứ ba là 8, nhưng chứng cứ nói chữ số thứ ba là 0.'],
      ['Mật mã là 2058.', 'Hai chữ số giữa bị đổi chỗ', 'Mật mã này có chữ số thứ hai là 0, nhưng chứng cứ nói chữ số thứ hai là 5.'],
      ['Mật mã là 2508.', 'Khớp cả năm mẩu giấy', 'Các chữ số lần lượt là 2, 5, 0, 8 và tổng bằng 2 + 5 + 0 + 8 = 15.'],
    ], correct: 2, success: 'Cạch! Cánh cửa tầng hầm mở ra. Đội Thám tử đã giải mã thành công mật mã bốn chữ số.', hint: 'Đọc lần lượt từng chữ số rồi kiểm tra tổng.',
  }),
  mk({
    order: 5, id: 'buc-tranh-bi-danh-cap', art: 'gallery', title: 'Bức tranh bị đánh cắp', subtitle: 'Phân tích lời khai', profile: 'standard',
    description: 'Bức tranh quý biến mất, ba người đưa ra ba lời khai khác nhau.', location: 'Phòng tranh của Câu lạc bộ Mỹ thuật',
    story: 'Bức tranh “Cánh đồng hoa” được treo trong phòng tranh nay đã biến mất. Ba người từng ở gần đó kể lại giờ giấc của mình, nhưng không phải lời nào cũng khớp với sổ sách. Đội Thám tử phải đối chiếu từng lời khai.',
    characters: [['Bạn An', 'Học viên vẽ tranh', '🎨'], ['Bạn Bình', 'Người trực phòng tranh', '🧑‍🎨'], ['Cô Chi', 'Quản lý phòng tranh', '🗂️']],
    objective: 'Đối chiếu lời khai với sổ sách để tìm người có lời khai không khớp.',
    tasks: ['Tính thời gian ở phòng vẽ', 'Đối chiếu giờ vào ra', 'So sánh các lời khai', 'Kiểm tra giờ khóa phòng', 'Rút ra lời khai sai'],
    clues: [
      ['🗣️', 'Lời khai của An', 'An khai: “Tôi ở phòng vẽ từ 2 giờ đến 3 giờ, sau đó đi về cùng cả lớp”.'],
      ['🗣️', 'Lời khai của Bình', 'Bình khai: “Tôi trực ở phòng tranh đến 4 giờ và thấy bức tranh vẫn treo lúc 3 giờ 30”.'],
      ['📒', 'Sổ ra vào', 'Sổ ghi: Bình ra khỏi phòng tranh lúc 3 giờ và không quay lại; cả lớp của An ra về lúc 3 giờ có thầy cô điểm danh.'],
      ['🔑', 'Giờ khóa phòng', 'Cô Chi khóa phòng lúc 4 giờ và ký vào sổ có hai người làm chứng.'],
      ['🖼️', 'Khung tranh', 'Khung tranh trống nhưng đinh treo không bị gãy, giống như tranh được gỡ xuống nhẹ nhàng.'],
    ],
    cons: [
      ['Lời khai của An không phù hợp chứng cứ.', 'Nghi ngờ lời khai của An', 'Lời khai của An khớp với sổ điểm danh của lớp lúc 3 giờ, nên không có mâu thuẫn.'],
      ['Lời khai của Bình không phù hợp chứng cứ.', 'Giờ trong lời khai bị sai', 'Bình nói ở phòng tranh đến 4 giờ và thấy tranh lúc 3 giờ 30, nhưng sổ ra vào ghi Bình đã rời đi lúc 3 giờ.'],
      ['Lời khai của cô Chi không phù hợp chứng cứ.', 'Nghi ngờ lời khai của cô Chi', 'Giờ khóa phòng của cô Chi có chữ ký và hai người làm chứng, nên khớp chứng cứ.'],
    ], correct: 1, success: 'Lời khai của Bình có giờ giấc không khớp sổ sách. Đội Thám tử mời Bình kể lại để tìm ra bức tranh.', hint: 'So sánh giờ trong từng lời khai với sổ ra vào.',
  }),
  mk({
    order: 6, id: 'phong-thi-nghiem', art: 'lab', title: 'Phòng thí nghiệm bí mật', subtitle: 'Phân tích nhiều dữ kiện', profile: 'standard',
    description: 'Phòng thí nghiệm bị khóa, chỉ mở được khi chọn đúng chiếc bình.', location: 'Phòng thí nghiệm khoa học',
    story: 'Cửa phòng thí nghiệm chỉ mở khi đặt đúng bình hóa chất vào khay. Có ba chiếc bình trông gần giống nhau. Năm dữ kiện trong sổ của nhà khoa học sẽ giúp chọn đúng chiếc bình cần dùng.',
    characters: [['Tiến sĩ Lam', 'Nhà khoa học trưởng', '🥼'], ['Bạn Hải', 'Trợ lý nhỏ', '🧪'], ['Mèo Thí Nghiệm', 'Bạn đồng hành', '🐈‍⬛']],
    objective: 'Đối chiếu năm dữ kiện để chọn chiếc bình phù hợp tất cả điều kiện.',
    tasks: ['Đọc dữ kiện về màu sắc', 'Đọc dữ kiện về dung tích', 'So sánh vị trí các bình', 'Kiểm tra số trên nhãn', 'Đối chiếu tất cả dữ kiện'],
    clues: [
      ['🎨', 'Dữ kiện về màu', 'Bình cần dùng không phải màu đỏ; chất lỏng bên trong màu xanh.'],
      ['📐', 'Dữ kiện về dung tích', 'Bình có dung tích 500 ml.'],
      ['🗄️', 'Dữ kiện về vị trí', 'Bình được đặt trên kệ trên cùng.'],
      ['🏷️', 'Dữ kiện về nhãn', 'Số trên nhãn là số lẻ: số 7.'],
      ['🟡', 'Dữ kiện về nắp', 'Nắp bình màu vàng.'],
    ],
    cons: [
      ['Bình dung tích 500 ml, chất lỏng xanh, ở kệ dưới cùng, nhãn số 7, nắp vàng.', 'Bình ở kệ dưới', 'Bình này đặt ở kệ dưới cùng, nhưng chứng cứ nói bình cần dùng ở kệ trên cùng.'],
      ['Bình dung tích 250 ml, chất lỏng đỏ, ở kệ trên cùng, nhãn số 4, nắp xanh.', 'Bình màu đỏ', 'Bình này màu đỏ, dung tích 250 ml, nhãn số chẵn và nắp xanh, trái với nhiều chứng cứ.'],
      ['Bình dung tích 500 ml, chất lỏng xanh, ở kệ trên cùng, nhãn số 7, nắp vàng.', 'Bình khớp mọi dữ kiện', 'Bình này khớp cả năm dữ kiện: màu xanh, 500 ml, kệ trên cùng, nhãn số 7, nắp vàng.'],
    ], correct: 2, success: 'Đặt đúng bình vào khay, cửa phòng thí nghiệm mở ra! Đối chiếu đủ dữ kiện là chìa khóa của nhà khoa học.', hint: 'Loại bình nào trái với ít nhất một dữ kiện.',
  }),
  mk({
    order: 7, id: 'ban-do-kho-bau', art: 'map', title: 'Bản đồ kho báu', subtitle: 'Xác định vị trí và đường đi', profile: 'standard',
    description: 'Một tấm bản đồ cũ ghi đường đi bằng những bước chân và hướng.', location: 'Khu vườn cổ phía sau Học viện',
    story: 'Trong thư viện, Đội Thám tử tìm thấy tấm bản đồ kho báu cũ. Muốn đến kho báu, phải đi đúng số bước theo đúng hướng Đông, Tây, Nam, Bắc. Chỉ cần đi sai một bước là sẽ lạc!',
    characters: [['Ông Tám', 'Người làm vườn', '🌳'], ['Bạn Mai', 'Người cầm bản đồ', '🗺️'], ['Vẹt Hoa Tiêu', 'Con vẹt chỉ đường', '🦜']],
    objective: 'Đi theo chỉ dẫn trên bản đồ để xác định đúng chỗ giấu kho báu.',
    tasks: ['Xác định điểm xuất phát', 'Tính quãng đường đi hướng Đông', 'Tính quãng đường đi hướng Bắc', 'Đi thêm một đoạn về hướng Tây', 'Kiểm tra vị trí cuối cùng'],
    clues: [
      ['🚪', 'Điểm xuất phát', 'Hành trình bắt đầu từ cổng đá cổ ở góc vườn.'],
      ['➡️', 'Hướng Đông', 'Từ cổng đá, đi 4 bước về hướng Đông.'],
      ['⬆️', 'Hướng Bắc', 'Rẽ trái đi 3 bước về hướng Bắc rồi dừng lại.'],
      ['⬅️', 'Hướng Tây', 'Kho báu cách điểm dừng đó đúng 1 bước về hướng Tây.'],
      ['🌺', 'Dấu hiệu cuối', 'Chỗ giấu kho báu có một bông hoa đỏ mọc bên cạnh.'],
    ],
    cons: [
      ['Kho báu ở ngay điểm dừng, cạnh cái cây khô.', 'Quên đi thêm một bước', 'Điểm dừng chưa phải chỗ có kho báu: còn phải đi thêm 1 bước về hướng Tây.'],
      ['Kho báu cách điểm dừng 1 bước về hướng Đông.', 'Nhầm hướng Đông – Tây', 'Chứng cứ nói kho báu nằm về hướng Tây của điểm dừng, không phải hướng Đông.'],
      ['Kho báu ở chỗ có bông hoa đỏ, cách điểm dừng 1 bước về hướng Tây.', 'Đi đúng toàn bộ chỉ dẫn', 'Đi 4 bước Đông, 3 bước Bắc rồi 1 bước Tây tới đúng chỗ có hoa đỏ.'],
    ], correct: 2, success: 'Dưới bông hoa đỏ là chiếc rương nhỏ! Nhờ đi đúng từng bước, Đội Thám tử đã tìm thấy kho báu.', hint: 'Đi lần lượt theo hướng, đừng bỏ bước nào.',
  }),
  mk({
    order: 8, id: 'ba-nghi-pham', art: 'school', title: 'Ba nghi phạm', subtitle: 'Loại trừ khả năng', profile: 'hard',
    description: 'Ba bạn cùng kể nơi mình ở giờ ra chơi, nhưng có một lời khai không phù hợp.', location: 'Sân trường và các phòng chức năng',
    story: 'Chiếc chuông cổ của trường bị lệch khỏi giá trong giờ ra chơi. Ba bạn đều nói mình đang ở nơi khác. Chỉ có một lời khai không phù hợp với chứng cứ. Đội Thám tử phải loại trừ từng khả năng một.',
    characters: [['Bạn Tí', 'Nói mình ở sân trường', '⚽'], ['Bạn Tèo', 'Nói mình ở thư viện', '📖'], ['Bạn Tủn', 'Nói mình ở phòng nhạc', '🎻']],
    objective: 'Loại trừ các lời khai đã được xác nhận để tìm lời khai không phù hợp.',
    tasks: ['Đọc ba lời khai', 'Kiểm tra lời khai thứ nhất', 'Kiểm tra lời khai thứ hai', 'Kiểm tra lời khai thứ ba', 'Loại trừ và kết luận'],
    clues: [
      ['🗣️', 'Ba lời khai', 'Tí: “Tớ đá bóng ở sân trường”. Tèo: “Tớ đọc sách ở thư viện”. Tủn: “Tớ tập đàn ở phòng nhạc”.'],
      ['📷', 'Camera sân trường', 'Camera sân trường ghi lại Tí đang đá bóng suốt giờ ra chơi.'],
      ['🎵', 'Cô giáo âm nhạc', 'Cô giáo âm nhạc xác nhận Tủn tập đàn ở phòng nhạc từ đầu đến cuối giờ ra chơi.'],
      ['🚫', 'Bảng thư viện', 'Bảng thông báo ghi: “Thư viện đóng cửa trong giờ ra chơi để kiểm kê sách”.'],
      ['🔔', 'Chiếc chuông', 'Chiếc chuông chỉ lệch vì gió làm rung giá treo lỏng; không bạn nào cố ý làm lệch.'],
    ],
    cons: [
      ['Lời khai của Tí không phù hợp chứng cứ.', 'Nghi ngờ Tí', 'Camera sân trường ghi Tí đá bóng suốt giờ ra chơi nên lời khai của Tí khớp chứng cứ.'],
      ['Lời khai của Tèo không phù hợp chứng cứ.', 'Thư viện đóng cửa', 'Tèo nói đọc sách ở thư viện nhưng thư viện đóng cửa trong giờ ra chơi, nên lời khai không khớp.'],
      ['Lời khai của Tủn không phù hợp chứng cứ.', 'Nghi ngờ Tủn', 'Cô giáo âm nhạc xác nhận Tủn tập đàn cả giờ ra chơi nên lời khai của Tủn khớp chứng cứ.'],
    ], correct: 1, success: 'Tèo nhớ nhầm nơi mình ở. Chiếc chuông chỉ bị gió làm lệch, mọi người đều vui vẻ.', hint: 'Loại các lời khai có người xác nhận trước.',
  }),
  mk({
    order: 9, id: 'can-phong-khong-loi-thoat', art: 'room', title: 'Căn phòng không lối thoát', subtitle: 'Suy luận nhiều bước', profile: 'hard',
    description: 'Đội Thám tử bị kẹt trong căn phòng có ba cánh cửa, chỉ một cửa là lối ra.', location: 'Căn phòng bí mật của Tháp Cổ',
    story: 'Cánh cửa phía sau lưng đã đóng lại! Trước mặt Đội Thám tử là ba cánh cửa mang số khác nhau. Chỉ một cánh cửa là lối thoát, các dòng chữ trên tường sẽ cho biết số nào là đúng.',
    characters: [['Bạn Dũng', 'Đội trưởng', '🧭'], ['Bạn Hà', 'Người đọc dòng chữ', '🔦'], ['Bóng đèn Sáng Tỏ', 'Đèn thông minh', '💡']],
    objective: 'Suy luận từng bước để tìm ra cánh cửa là lối thoát.',
    tasks: ['Đọc dòng chữ đầu tiên', 'Loại bớt cánh cửa bằng dòng thứ hai', 'Tiếp tục loại trừ', 'Kiểm tra dòng thứ tư', 'Xác nhận bằng dòng cuối'],
    clues: [
      ['🚪', 'Ba cánh cửa', 'Ba cánh cửa mang số 15, 20 và 35.'],
      ['🧱', 'Dòng chữ thứ nhất', 'Số trên cửa thoát chia hết cho 5.'],
      ['🧱', 'Dòng chữ thứ hai', 'Số trên cửa thoát nhỏ hơn 30.'],
      ['🧱', 'Dòng chữ thứ ba', 'Số trên cửa thoát là số lẻ.'],
      ['🧱', 'Dòng chữ cuối', 'Tổng hai chữ số của số trên cửa thoát bằng 6.'],
    ],
    cons: [
      ['Cửa số 20 là lối thoát.', 'Số chẵn', '20 là số chẵn và tổng hai chữ số bằng 2, trái với các dòng chữ trên tường.'],
      ['Cửa số 35 là lối thoát.', 'Số quá lớn', '35 không nhỏ hơn 30 và tổng hai chữ số bằng 8, trái với các dòng chữ.'],
      ['Cửa số 15 là lối thoát.', 'Khớp mọi dòng chữ', '15 chia hết cho 5, nhỏ hơn 30, là số lẻ và có tổng hai chữ số 1 + 5 = 6.'],
    ], correct: 2, success: 'Cánh cửa số 15 mở ra, ánh sáng tràn vào! Suy luận từng bước đã đưa cả đội ra ngoài an toàn.', hint: 'Loại từng cửa trái với một dòng chữ.',
  }),
  mk({
    order: 10, id: 'bi-mat-thanh-pho', art: 'city', title: 'Bí mật thành phố Tri Thức', subtitle: 'Tổng hợp nhiều kỹ năng', profile: 'hard',
    description: 'Vụ án lớn nhất: ghép các manh mối cũ để tìm bí mật của cả thành phố.', location: 'Toàn thành phố Tri Thức',
    story: 'Chiếc hộp, dãy số, tấm bản đồ… tất cả các vụ án trước đều là mảnh ghép của một bí mật lớn. Đội Thám tử phải kết nối các manh mối để biết bí mật của thành phố Tri Thức đang được cất giữ ở đâu.',
    characters: [['Thị trưởng Sáng', 'Người đứng đầu thành phố', '🎩'], ['Đội trưởng Thám tử', 'Người dẫn đầu cuộc điều tra', '🕵️'], ['Cú Mèo Số', 'Linh vật thông thái', '🦉']],
    objective: 'Tổng hợp các manh mối từ những vụ án trước để biết nơi cất giữ bí mật.',
    tasks: ['Nhớ lại manh mối của chiếc hộp', 'Nhớ lại manh mối của dãy số', 'Đọc lại bản đồ kho báu', 'Đối chiếu hình khóa', 'Hoàn thiện hồ sơ cuối cùng'],
    clues: [
      ['📦', 'Từ chiếc hộp', 'Chiếc hộp gỗ ở phòng bảo quản chứa một chiếc chìa khóa vàng khắc hình mặt đồng hồ.'],
      ['🔢', 'Từ dãy số', 'Sau cánh cửa dãy số có tấm biển: “Hãy tìm nơi cao nhất của thành phố”.'],
      ['🗺️', 'Từ bản đồ', 'Rương kho báu chứa mảnh giấy vẽ một tòa tháp cao có mặt đồng hồ lớn.'],
      ['🔐', 'Hình ổ khóa', 'Ổ khóa bí mật có hình mặt đồng hồ, vừa khít chiếc chìa khóa vàng.'],
      ['✉️', 'Thư của thị trưởng', 'Thư viết: “Bí mật của thành phố được cất ở nơi cao nhất, có mặt đồng hồ chỉ giờ cho mọi người”.'],
    ],
    cons: [
      ['Bí mật được cất ở Bảo tàng Thành phố.', 'Bảo tàng không có khóa đồng hồ', 'Bảo tàng không phải nơi cao nhất và không có ổ khóa hình đồng hồ.'],
      ['Bí mật được cất ở Học viện Tri Thức.', 'Học viện chỉ là nơi cất chìa', 'Học viện chỉ là nơi cất chiếc hộp có chìa, không phải nơi cao nhất có mặt đồng hồ.'],
      ['Bí mật được cất trong Tháp Đồng Hồ.', 'Khớp mọi manh mối', 'Tháp Đồng Hồ là nơi cao nhất, có mặt đồng hồ, và chiếc chìa khóa vàng hình đồng hồ vừa khít ổ khóa ở đó.'],
    ], correct: 2, success: 'Bí mật thành phố Tri Thức được mở ra! Đội Thám tử Toán học trở thành huyền thoại phá án.', hint: 'Tìm điểm chung của chìa khóa, bản đồ và bức thư.',
  }),
];
