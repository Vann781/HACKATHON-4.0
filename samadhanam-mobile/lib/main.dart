import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:get_it/get_it.dart';
import 'core/api/api_client.dart';
import 'core/auth/auth_service.dart';
import 'features/auth/bloc/auth_bloc.dart';
import 'features/report/bloc/report_bloc.dart';
import 'app.dart';

final getIt = GetIt.instance;

void setupDependencies() {
  getIt.registerLazySingleton<ApiClient>(() => ApiClient());
  getIt.registerLazySingleton<AuthService>(
    () => AuthService(getIt<ApiClient>()),
  );
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  setupDependencies();

  runApp(
    MultiBlocProvider(
      providers: [
        BlocProvider<AuthBloc>(
          create: (context) => AuthBloc(
            authService: getIt<AuthService>(),
            apiClient: getIt<ApiClient>(),
          ),
        ),
        BlocProvider<ReportBloc>(
          create: (context) => ReportBloc(apiClient: getIt<ApiClient>()),
        ),
      ],
      child: const SamadhanamApp(),
    ),
  );
}
