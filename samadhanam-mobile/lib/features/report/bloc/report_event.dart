part of 'report_bloc.dart';

abstract class ReportEvent extends Equatable {
  const ReportEvent();

  @override
  List<Object?> get props => [];
}

class SubmitReport extends ReportEvent {
  final String category;
  final String description;
  final double latitude;
  final double longitude;
  final List<XFile> mediaFiles;
  final bool isCorruption;

  const SubmitReport({
    required this.category,
    required this.description,
    required this.latitude,
    required this.longitude,
    required this.mediaFiles,
    required this.isCorruption,
  });

  @override
  List<Object?> get props => [
    category,
    description,
    latitude,
    longitude,
    mediaFiles,
    isCorruption,
  ];
}

class LoadMyReports extends ReportEvent {
  final int page;
  final int limit;

  const LoadMyReports({this.page = 1, this.limit = 20});

  @override
  List<Object?> get props => [page, limit];
}
