import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../api/api_client.dart';

class AuthService {
  final ApiClient _apiClient;
  final _storage = const FlutterSecureStorage();

  AuthService(this._apiClient);

  Future<String> requestOtp(String phone) async {
    final response = await _apiClient.post(
      '/auth/request-otp',
      data: {'phone': phone},
    );
    return response.data['otp'] ?? '';
  }

  Future<AuthResult> verifyOtp(String phone, String otp, {String? name}) async {
    final response = await _apiClient.post(
      '/auth/verify-otp',
      data: {'phone': phone, 'otp': otp, if (name != null) 'name': name},
    );

    final data = response.data['data'];
    await _storage.write(key: 'access_token', value: data['accessToken']);
    await _storage.write(key: 'refresh_token', value: data['refreshToken']);
    await _storage.write(key: 'user', value: data['user'].toString());

    return AuthResult(
      user: User.fromJson(data['user']),
      accessToken: data['accessToken'],
      refreshToken: data['refreshToken'],
    );
  }

  Future<User?> getCurrentUser() async {
    final userJson = await _storage.read(key: 'user');
    if (userJson == null) return null;
    return User.fromJson({'name': userJson});
  }

  Future<bool> isLoggedIn() async {
    final token = await _storage.read(key: 'access_token');
    return token != null;
  }

  Future<void> logout() async {
    try {
      await _apiClient.post('/auth/logout');
    } catch (_) {}
    await _storage.deleteAll();
  }

  Future<void> updateFcmToken(String token) async {
    await _apiClient.put('/auth/fcm-token', data: {'fcmToken': token});
  }
}

class AuthResult {
  final User user;
  final String accessToken;
  final String refreshToken;

  AuthResult({
    required this.user,
    required this.accessToken,
    required this.refreshToken,
  });
}

class User {
  final String id;
  final String name;
  final String phone;
  final String? email;
  final String role;
  final String? district;
  final String? state;

  User({
    required this.id,
    required this.name,
    required this.phone,
    this.email,
    required this.role,
    this.district,
    this.state,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? json['_id'] ?? '',
      name: json['name'] ?? '',
      phone: json['phone'] ?? '',
      email: json['email'],
      role: json['role'] ?? 'citizen',
      district: json['district'],
      state: json['state'],
    );
  }

  bool get isOfficial => role != 'citizen';
  bool get isAdmin => role == 'admin';
}
