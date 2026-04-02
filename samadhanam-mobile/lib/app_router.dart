import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../features/auth/bloc/auth_bloc.dart';
import '../features/auth/pages/login_page.dart';
import '../features/auth/pages/otp_page.dart';
import '../features/report/pages/report_page.dart';
import '../features/report/pages/camera_page.dart';
import '../features/track/pages/track_page.dart';
import '../features/track/pages/complaint_detail_page.dart';
import '../features/dashboard/pages/dashboard_page.dart';
import '../features/home/pages/home_page.dart';
import '../shared/widgets/main_scaffold.dart';

class AppRouter {
  static final _rootNavigatorKey = GlobalKey<NavigatorState>();
  static final _shellNavigatorKey = GlobalKey<NavigatorState>();

  static GoRouter get router => _router;

  static final _router = GoRouter(
    navigatorKey: _rootNavigatorKey,
    initialLocation: '/',
    redirect: (context, state) {
      final authState = context.read<AuthBloc>().state;
      final isLoggedIn = authState is AuthAuthenticated;
      final isAuthRoute =
          state.matchedLocation == '/login' || state.matchedLocation == '/otp';

      if (!isLoggedIn && !isAuthRoute) {
        return '/login';
      }

      if (isLoggedIn && isAuthRoute) {
        return '/';
      }

      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (context, state) => const LoginPage()),
      GoRoute(
        path: '/otp',
        builder: (context, state) {
          final phone = state.extra as String? ?? '';
          return OtpPage(phone: phone);
        },
      ),
      ShellRoute(
        navigatorKey: _shellNavigatorKey,
        builder: (context, state, child) => MainScaffold(child: child),
        routes: [
          GoRoute(path: '/', builder: (context, state) => const HomePage()),
          GoRoute(
            path: '/report',
            builder: (context, state) => const ReportPage(),
          ),
          GoRoute(
            path: '/track',
            builder: (context, state) => const TrackPage(),
          ),
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => const DashboardPage(),
          ),
        ],
      ),
      GoRoute(path: '/camera', builder: (context, state) => const CameraPage()),
      GoRoute(
        path: '/complaint/:id',
        builder: (context, state) {
          final id = state.pathParameters['id']!;
          return ComplaintDetailPage(complaintId: id);
        },
      ),
    ],
  );
}
