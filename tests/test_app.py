import unittest

from app import app


class TrafficAppTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_home_page_loads(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)

    def test_optimize_endpoint_returns_signal_data(self):
        response = self.client.post('/api/optimize', json={
            'north': 20,
            'south': 14,
            'east': 9,
            'west': 17,
        })
        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertIn('best_lane', payload)
        self.assertIn('green_time', payload)
        self.assertIn('waiting_time', payload)
        self.assertIn('status', payload)
        self.assertEqual(payload['status'], 'success')

    def test_dashboard_summary_endpoint_returns_data(self):
        response = self.client.get('/api/dashboard')
        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertEqual(payload['status'], 'success')
        self.assertIn('lanes', payload)
        self.assertIn('summary', payload)


if __name__ == '__main__':
    unittest.main()
