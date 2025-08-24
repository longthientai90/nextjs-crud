# Requirements Document

## Introduction

Tính năng xác thực JWT (JSON Web Token) cho phép người dùng đăng nhập vào hệ thống quản lý topic. Hệ thống sẽ yêu cầu xác thực trước khi cho phép truy cập vào các chức năng chính của ứng dụng. Người dùng chưa đăng nhập sẽ được chuyển hướng đến trang đăng nhập, và có thể đăng xuất khi cần thiết.

## Requirements

### Requirement 1

**User Story:** Là một người dùng chưa đăng nhập, tôi muốn được chuyển hướng đến trang đăng nhập khi truy cập website, để đảm bảo chỉ người dùng được xác thực mới có thể sử dụng hệ thống.

#### Acceptance Criteria

1. WHEN người dùng truy cập bất kỳ trang nào của website mà chưa có JWT token hợp lệ THEN hệ thống SHALL chuyển hướng đến trang đăng nhập
2. WHEN người dùng truy cập trang đăng nhập mà đã có JWT token hợp lệ THEN hệ thống SHALL chuyển hướng đến trang chủ
3. WHEN JWT token hết hạn THEN hệ thống SHALL tự động chuyển hướng người dùng đến trang đăng nhập

### Requirement 2

**User Story:** Là một người dùng, tôi muốn đăng nhập bằng username và password, để có thể truy cập vào các chức năng của hệ thống quản lý topic.

#### Acceptance Criteria

1. WHEN người dùng nhập username và password hợp lệ THEN hệ thống SHALL tạo JWT token và lưu vào localStorage
2. WHEN người dùng nhập thông tin đăng nhập không hợp lệ THEN hệ thống SHALL hiển thị thông báo lỗi rõ ràng
3. WHEN đăng nhập thành công THEN hệ thống SHALL chuyển hướng người dùng đến trang chủ
4. WHEN form đăng nhập được submit mà thiếu username hoặc password THEN hệ thống SHALL hiển thị thông báo yêu cầu nhập đầy đủ thông tin

### Requirement 3

**User Story:** Là một người dùng đã đăng nhập, tôi muốn có thể đăng xuất khỏi hệ thống, để bảo mật tài khoản của mình khi sử dụng máy tính chung.

#### Acceptance Criteria

1. WHEN người dùng click vào nút đăng xuất THEN hệ thống SHALL xóa JWT token khỏi localStorage
2. WHEN đăng xuất thành công THEN hệ thống SHALL chuyển hướng người dùng đến trang đăng nhập
3. WHEN người dùng đã đăng nhập THEN nút đăng xuất SHALL hiển thị trong navbar

### Requirement 4

**User Story:** Là một người dùng đã đăng nhập, tôi muốn JWT token tự động được gửi kèm trong các API request, để có thể thực hiện các thao tác CRUD với topics.

#### Acceptance Criteria

1. WHEN người dùng thực hiện bất kỳ API call nào THEN JWT token SHALL được tự động thêm vào Authorization header
2. WHEN JWT token không hợp lệ hoặc hết hạn trong API call THEN hệ thống SHALL trả về lỗi 401 Unauthorized
3. WHEN nhận được lỗi 401 từ API THEN client SHALL tự động chuyển hướng đến trang đăng nhập

### Requirement 5

**User Story:** Là một admin hệ thống, tôi muốn có API endpoint để xác thực thông tin đăng nhập, để có thể tạo và trả về JWT token cho người dùng hợp lệ.

#### Acceptance Criteria

1. WHEN API nhận được POST request đến /api/auth/login với username và password THEN hệ thống SHALL kiểm tra thông tin trong database
2. WHEN thông tin đăng nhập hợp lệ THEN API SHALL tạo JWT token với thời gian hết hạn và trả về cho client
3. WHEN thông tin đăng nhập không hợp lệ THEN API SHALL trả về lỗi 401 với thông báo phù hợp
4. WHEN JWT token được tạo THEN token SHALL chứa user ID và thời gian hết hạn

### Requirement 6

**User Story:** Là một admin hệ thống, tôi muốn có middleware để xác thực JWT token trong các API endpoint, để bảo vệ các API chỉ cho phép người dùng đã đăng nhập truy cập.

#### Acceptance Criteria

1. WHEN API endpoint được bảo vệ nhận request THEN middleware SHALL kiểm tra JWT token trong Authorization header
2. WHEN JWT token hợp lệ THEN middleware SHALL cho phép request tiếp tục và thêm user info vào request object
3. WHEN JWT token không hợp lệ, thiếu, hoặc hết hạn THEN middleware SHALL trả về lỗi 401 Unauthorized
4. WHEN middleware xác thực thành công THEN user ID SHALL có sẵn trong các API handler tiếp theo