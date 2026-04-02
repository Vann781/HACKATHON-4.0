import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:intl/intl.dart';
import '../../../core/api/api_client.dart';
import '../../../shared/widgets/loading_overlay.dart';

class ComplaintDetailPage extends StatefulWidget {
  final String complaintId;

  const ComplaintDetailPage({super.key, required this.complaintId});

  @override
  State<ComplaintDetailPage> createState() => _ComplaintDetailPageState();
}

class _ComplaintDetailPageState extends State<ComplaintDetailPage> {
  Map<String, dynamic>? _complaint;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadComplaint();
  }

  Future<void> _loadComplaint() async {
    try {
      final apiClient = context.read<ApiClient>();
      final response = await apiClient.get('/complaints/${widget.complaintId}');
      setState(() {
        _complaint = response.data['data'];
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Failed to load: $e')));
      }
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
      default:
        return Colors.grey;
    }
  }

  int _getStatusIndex(String status) {
    const statuses = [
      'submitted',
      'under_review',
      'assigned',
      'in_progress',
      'resolved',
    ];
    return statuses.indexOf(status);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.complaintId)),
      body: LoadingOverlay(
        isLoading: _isLoading,
        child: _complaint != null
            ? SingleChildScrollView(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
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
                            const SizedBox(height: 16),
                            _buildStatusTimeline(),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Details',
                              style: Theme.of(context).textTheme.titleMedium
                                  ?.copyWith(fontWeight: FontWeight.bold),
                            ),
                            const Divider(),
                            _buildDetailRow(
                              'Category',
                              _complaint!['category'] ?? '',
                            ),
                            _buildDetailRow(
                              'Priority',
                              _complaint!['priority'] ?? 'medium',
                            ),
                            _buildDetailRow(
                              'District',
                              _complaint!['location']?['district'] ?? '',
                            ),
                            _buildDetailRow(
                              'State',
                              _complaint!['location']?['state'] ?? '',
                            ),
                            _buildDetailRow(
                              'Submitted',
                              DateFormat('PPP').format(
                                DateTime.parse(
                                  _complaint!['createdAt'] ??
                                      DateTime.now().toString(),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Description',
                              style: Theme.of(context).textTheme.titleMedium
                                  ?.copyWith(fontWeight: FontWeight.bold),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              _complaint!['description'] ?? 'No description',
                            ),
                          ],
                        ),
                      ),
                    ),
                    if (_complaint!['escalationHistory'] != null &&
                        (_complaint!['escalationHistory'] as List)
                            .isNotEmpty) ...[
                      const SizedBox(height: 16),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Escalation History',
                                style: Theme.of(context).textTheme.titleMedium
                                    ?.copyWith(fontWeight: FontWeight.bold),
                              ),
                              const Divider(),
                              ...(_complaint!['escalationHistory'] as List).map(
                                (esc) {
                                  return ListTile(
                                    leading: const Icon(
                                      Icons.arrow_upward,
                                      color: Colors.red,
                                    ),
                                    title: Text(
                                      'Escalated to Level ${esc['level']}',
                                    ),
                                    subtitle: Text(
                                      DateFormat('PPP p').format(
                                        DateTime.parse(esc['escalatedAt']),
                                      ),
                                    ),
                                  );
                                },
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              )
            : const Center(child: Text('Complaint not found')),
      ),
    );
  }

  Widget _buildStatusTimeline() {
    const statuses = [
      'Submitted',
      'Under Review',
      'Assigned',
      'In Progress',
      'Resolved',
    ];
    final currentIndex = _getStatusIndex(_complaint!['status'] ?? 'submitted');

    return Column(
      children: List.generate(statuses.length, (index) {
        final isCompleted = index <= currentIndex;
        final isCurrent = index == currentIndex;

        return Row(
          children: [
            Column(
              children: [
                Container(
                  width: 24,
                  height: 24,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isCompleted ? Colors.green : Colors.grey.shade300,
                    border: isCurrent
                        ? Border.all(color: Colors.green, width: 3)
                        : null,
                  ),
                  child: isCompleted
                      ? const Icon(Icons.check, size: 16, color: Colors.white)
                      : null,
                ),
                if (index < statuses.length - 1)
                  Container(
                    width: 2,
                    height: 24,
                    color: index < currentIndex
                        ? Colors.green
                        : Colors.grey.shade300,
                  ),
              ],
            ),
            const SizedBox(width: 12),
            Text(
              statuses[index],
              style: TextStyle(
                fontWeight: isCurrent ? FontWeight.bold : FontWeight.normal,
                color: isCompleted ? Colors.black : Colors.grey,
              ),
            ),
          ],
        );
      }),
    );
  }

  Widget _buildDetailRow(String label, String value) {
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
