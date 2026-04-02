import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../core/api/api_client.dart';
import '../../../shared/widgets/loading_overlay.dart';

class TrackPage extends StatefulWidget {
  const TrackPage({super.key});

  @override
  State<TrackPage> createState() => _TrackPageState();
}

class _TrackPageState extends State<TrackPage> {
  final _searchController = TextEditingController();
  bool _isLoading = false;
  Map<String, dynamic>? _complaint;

  @override
  void initState() {
    super.initState();
  }

  Future<void> _searchComplaint() async {
    if (_searchController.text.isEmpty) return;

    setState(() => _isLoading = true);
    try {
      final apiClient = context.read<ApiClient>();
      final response = await apiClient.get(
        '/complaints/${_searchController.text}',
      );
      setState(() => _complaint = response.data['data']);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Complaint not found')));
        setState(() => _complaint = null);
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'submitted':
        return Colors.blue;
      case 'under_review':
      case 'in_progress':
        return Colors.orange;
      case 'assigned':
        return Colors.purple;
      case 'resolved':
        return Colors.green;
      case 'escalated':
        return Colors.red;
      case 'rejected':
        return Colors.grey;
      default:
        return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Track Complaint')),
      body: LoadingOverlay(
        isLoading: _isLoading,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextField(
                controller: _searchController,
                decoration: InputDecoration(
                  hintText: 'Enter Complaint ID (e.g., SAM-2025-000123)',
                  prefixIcon: const Icon(Icons.search),
                  suffixIcon: IconButton(
                    icon: const Icon(Icons.clear),
                    onPressed: () {
                      _searchController.clear();
                      setState(() => _complaint = null);
                    },
                  ),
                ),
                onSubmitted: (_) => _searchComplaint(),
              ),
              const SizedBox(height: 8),
              ElevatedButton(
                onPressed: _searchComplaint,
                child: const Text('Track'),
              ),
              const SizedBox(height: 24),
              if (_complaint != null) ...[
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              _complaint!['complaintId'] ?? '',
                              style: Theme.of(context).textTheme.titleLarge
                                  ?.copyWith(fontWeight: FontWeight.bold),
                            ),
                            Chip(
                              label: Text(
                                _complaint!['status']
                                        ?.toString()
                                        .replaceAll('_', ' ')
                                        .toUpperCase() ??
                                    '',
                                style: TextStyle(
                                  color: _getStatusColor(
                                    _complaint!['status'] ?? '',
                                  ),
                                  fontWeight: FontWeight.bold,
                                  fontSize: 12,
                                ),
                              ),
                              backgroundColor: _getStatusColor(
                                _complaint!['status'] ?? '',
                              ).withOpacity(0.1),
                            ),
                          ],
                        ),
                        const Divider(),
                        _buildInfoRow(
                          'Category',
                          _complaint!['category'] ?? '',
                        ),
                        _buildInfoRow(
                          'Location',
                          _complaint!['location']?['address'] ??
                              '${_complaint!['location']?['district']}, ${_complaint!['location']?['state']}',
                        ),
                        _buildInfoRow(
                          'Description',
                          _complaint!['description'] ?? '',
                        ),
                        _buildInfoRow(
                          'Priority',
                          _complaint!['priority'] ?? 'medium',
                        ),
                        const SizedBox(height: 16),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton(
                            onPressed: () {
                              context.push(
                                '/complaint/${_complaint!['complaintId']}',
                              );
                            },
                            child: const Text('View Details'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ] else ...[
                Expanded(
                  child: Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.search,
                          size: 64,
                          color: Colors.grey.shade400,
                        ),
                        const SizedBox(height: 16),
                        Text(
                          'Enter your Complaint ID to track status',
                          style: TextStyle(color: Colors.grey.shade600),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 100,
            child: Text(
              '$label:',
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                color: Colors.grey,
              ),
            ),
          ),
          Expanded(child: Text(value)),
        ],
      ),
    );
  }
}
