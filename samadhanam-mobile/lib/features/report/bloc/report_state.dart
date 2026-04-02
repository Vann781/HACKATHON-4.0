part of 'report_bloc.dart';

abstract class ReportState extends Equatable {
  const ReportState();

  @override
  List<Object?> get props => [];
}

class ReportInitial extends ReportState {}

class ReportLoading extends ReportState {}

class ReportSubmitted extends ReportState {
  final String complaintId;
  final String status;

  const ReportSubmitted({required this.complaintId, required this.status});

  @override
  List<Object?> get props => [complaintId, status];
}

class ReportsLoaded extends ReportState {
  final List<Complaint> complaints;

  const ReportsLoaded({required this.complaints});

  @override
  List<Object?> get props => [complaints];
}

class ReportError extends ReportState {
  final String message;

  const ReportError({required this.message});

  @override
  List<Object?> get props => [message];
}
