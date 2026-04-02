import 'dart:io';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import 'package:image_picker/image_picker.dart';
import '../../../core/api/api_client.dart';

part 'report_event.dart';
part 'report_state.dart';

class ReportBloc extends Bloc<ReportEvent, ReportState> {
  final ApiClient apiClient;

  ReportBloc({required this.apiClient}) : super(ReportInitial()) {
    on<SubmitReport>(_onSubmitReport);
    on<LoadMyReports>(_onLoadMyReports);
  }

  Future<void> _onSubmitReport(
    SubmitReport event,
    Emitter<ReportState> emit,
  ) async {
    emit(ReportLoading());
    try {
      final formData = FormData();
      formData.fields.add(MapEntry('category', event.category));
      formData.fields.add(MapEntry('description', event.description));
      formData.fields.add(MapEntry('latitude', event.latitude.toString()));
      formData.fields.add(MapEntry('longitude', event.longitude.toString()));
      formData.fields.add(
        MapEntry('isCorruption', event.isCorruption.toString()),
      );

      for (var i = 0; i < event.mediaFiles.length; i++) {
        formData.files.add(
          MapEntry(
            'media',
            await MultipartFile.fromFile(
              event.mediaFiles[i].path,
              filename: 'image_$i.jpg',
            ),
          ),
        );
      }

      final response = await apiClient.uploadFile('/complaints', formData);
      final data = response.data['data'];

      emit(
        ReportSubmitted(
          complaintId: data['complaintId'],
          status: data['status'],
        ),
      );
    } catch (e) {
      emit(ReportError(message: e.toString()));
    }
  }

  Future<void> _onLoadMyReports(
    LoadMyReports event,
    Emitter<ReportState> emit,
  ) async {
    emit(ReportLoading());
    try {
      final response = await apiClient.get(
        '/complaints/my',
        queryParameters: {'page': event.page, 'limit': event.limit},
      );
      final complaints = (response.data['data'] as List)
          .map((e) => Complaint.fromJson(e))
          .toList();
      emit(ReportsLoaded(complaints: complaints));
    } catch (e) {
      emit(ReportError(message: e.toString()));
    }
  }
}

class Complaint {
  final String id;
  final String complaintId;
  final String category;
  final String description;
  final String status;
  final String district;
  final DateTime createdAt;

  Complaint({
    required this.id,
    required this.complaintId,
    required this.category,
    required this.description,
    required this.status,
    required this.district,
    required this.createdAt,
  });

  factory Complaint.fromJson(Map<String, dynamic> json) {
    return Complaint(
      id: json['_id'],
      complaintId: json['complaintId'],
      category: json['category'],
      description: json['description'],
      status: json['status'],
      district: json['location']?['district'] ?? '',
      createdAt: DateTime.parse(json['createdAt']),
    );
  }
}
