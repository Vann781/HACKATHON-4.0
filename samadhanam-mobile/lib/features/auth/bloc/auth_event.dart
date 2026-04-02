part of 'auth_bloc.dart';

abstract class AuthEvent extends Equatable {
  const AuthEvent();

  @override
  List<Object?> get props => [];
}

class AuthCheckRequested extends AuthEvent {}

class AuthOtpRequested extends AuthEvent {
  final String phone;

  const AuthOtpRequested(this.phone);

  @override
  List<Object?> get props => [phone];
}

class AuthOtpVerified extends AuthEvent {
  final String phone;
  final String otp;
  final String? name;

  const AuthOtpVerified({required this.phone, required this.otp, this.name});

  @override
  List<Object?> get props => [phone, otp, name];
}

class AuthLogoutRequested extends AuthEvent {}
