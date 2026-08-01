"""
Smart Traffic Signal Environment - 4-way intersection
"""

import numpy as np
import gymnasium as gym
from gymnasium import spaces


class TrafficSignalEnv(gym.Env):
    metadata = {"render_modes": ["human", "rgb_array"], "render_fps": 10}

    NS_GREEN = 0
    EW_GREEN = 1

    def __init__(
        self,
        max_steps: int = 500,
        arrival_rate: float = 0.3,
        max_queue: int = 30,
        min_green: int = 5,
        max_green: int = 40,
        render_mode: str | None = None,
    ):
        super().__init__()
        self.max_steps = max_steps
        self.arrival_rate = arrival_rate
        self.max_queue = max_queue
        self.min_green = min_green
        self.max_green = max_green
        self.render_mode = render_mode

        self.observation_space = spaces.Box(
            low=0.0, high=1.0, shape=(10,), dtype=np.float32
        )
        self.action_space = spaces.Discrete(2)
        self.reset()

    def reset(self, seed=None, options=None):
        super().reset(seed=seed)
        self.queues = np.zeros(4, dtype=np.float32)
        self.waiting = np.zeros(4, dtype=np.float32)
        self.phase = self.NS_GREEN
        self.phase_elapsed = 0
        self.step_count = 0
        self.total_throughput = 0
        self.total_wait = 0.0
        self.history = {
            "queues": [], "waits": [], "throughput": [], "phase": [], "reward": [],
        }
        return self._get_obs(), self._get_info()

    def _get_obs(self):
        q_norm = self.queues / self.max_queue
        w_norm = np.clip(self.waiting / 50.0, 0, 1)
        phase_onehot = 1.0 if self.phase == self.NS_GREEN else 0.0
        elapsed_norm = min(self.phase_elapsed / self.max_green, 1.0)
        return np.concatenate(
            [q_norm, w_norm, [phase_onehot, elapsed_norm]]
        ).astype(np.float32)

    def _get_info(self):
        return {
            "queues": self.queues.copy(),
            "waiting": self.waiting.copy(),
            "phase": self.phase,
            "phase_elapsed": self.phase_elapsed,
            "throughput": self.total_throughput,
            "avg_wait": self.total_wait / max(self.step_count, 1),
        }

    def step(self, action):
        self.step_count += 1
        terminated = False
        truncated = self.step_count >= self.max_steps

        switch = action == 1
        if switch and self.phase_elapsed >= self.min_green:
            self.phase = 1 - self.phase
            self.phase_elapsed = 0
        else:
            self.phase_elapsed += 1
            if self.phase_elapsed >= self.max_green:
                self.phase = 1 - self.phase
                self.phase_elapsed = 0

        arrivals = self.np_random.binomial(1, self.arrival_rate, size=4).astype(np.float32)
        self.queues = np.minimum(self.queues + arrivals, self.max_queue)

        served = 0
        if self.phase == self.NS_GREEN:
            for i in [0, 1]:
                if self.queues[i] > 0:
                    leave = min(2, self.queues[i])
                    self.queues[i] -= leave
                    served += leave
                    self.waiting[i] = max(0, self.waiting[i] - leave * 0.5)
        else:
            for i in [2, 3]:
                if self.queues[i] > 0:
                    leave = min(2, self.queues[i])
                    self.queues[i] -= leave
                    served += leave
                    self.waiting[i] = max(0, self.waiting[i] - leave * 0.5)

        self.total_throughput += served
        self.waiting += self.queues * 0.1
        self.total_wait += float(np.sum(self.waiting))

        # REWARD FORMULA
        queue_penalty = -0.5 * np.sum(self.queues)
        wait_penalty = -0.1 * np.sum(self.waiting)
        throughput_bonus = 2.0 * served
        switch_penalty = -0.5 if switch and self.phase_elapsed < self.min_green else 0.0
        reward = queue_penalty + wait_penalty + throughput_bonus + switch_penalty

        self.history["queues"].append(self.queues.copy())
        self.history["waits"].append(self.waiting.copy())
        self.history["throughput"].append(served)
        self.history["phase"].append(self.phase)
        self.history["reward"].append(reward)

        return self._get_obs(), reward, terminated, truncated, self._get_info()


class FixedTimeController:
    def __init__(self, green_ns=15, green_ew=15):
        self.green_ns = green_ns
        self.green_ew = green_ew
        self.timer = 0
        self.phase = 0

    def act(self, obs):
        self.timer += 1
        if self.phase == 0 and self.timer >= self.green_ns:
            self.phase = 1
            self.timer = 0
            return 1
        if self.phase == 1 and self.timer >= self.green_ew:
            self.phase = 0
            self.timer = 0
            return 1
        return 0


class RandomController:
    def act(self, obs):
        return np.random.randint(0, 2)