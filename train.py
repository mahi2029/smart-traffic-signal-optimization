from pathlib import Path
import numpy as np
from tqdm import tqdm

from env.traffic_env import TrafficSignalEnv, FixedTimeController
from agent.dqn_agent import DQNAgent


def train_agent(
    episodes: int = 300,
    max_steps: int = 400,
    arrival_rate: float = 0.35,
    save_path: str = "models/dqn_traffic.pth",
    log_every: int = 20,
):
    env = TrafficSignalEnv(max_steps=max_steps, arrival_rate=arrival_rate)
    agent = DQNAgent(state_dim=10, action_dim=2)

    episode_rewards = []
    episode_throughputs = []
    episode_avg_waits = []

    pbar = tqdm(range(episodes), desc="Training DQN")
    for ep in pbar:
        state, _ = env.reset()
        total_reward = 0.0
        done = False

        while not done:
            action = agent.select_action(state, explore=True)
            next_state, reward, terminated, truncated, info = env.step(action)
            done = terminated or truncated
            agent.store(state, action, reward, next_state, float(done))
            agent.train_step()
            state = next_state
            total_reward += reward

        episode_rewards.append(total_reward)
        episode_throughputs.append(info["throughput"])
        episode_avg_waits.append(info["avg_wait"])

        if (ep + 1) % log_every == 0:
            avg_r = np.mean(episode_rewards[-log_every:])
            avg_t = np.mean(episode_throughputs[-log_every:])
            avg_w = np.mean(episode_avg_waits[-log_every:])
            pbar.set_postfix({
                "avg_R": f"{avg_r:.1f}",
                "thru": f"{avg_t:.0f}",
                "wait": f"{avg_w:.1f}",
                "eps": f"{agent.epsilon:.2f}",
            })

    Path(save_path).parent.mkdir(parents=True, exist_ok=True)
    agent.save(save_path)
    print(f"\nModel saved to {save_path}")

    return {
        "rewards": episode_rewards,
        "throughputs": episode_throughputs,
        "avg_waits": episode_avg_waits,
        "agent": agent,
        "final_epsilon": agent.epsilon,
    }


def evaluate(
    agent: DQNAgent | None = None,
    model_path: str = "models/dqn_traffic.pth",
    episodes: int = 20,
    max_steps: int = 400,
    arrival_rate: float = 0.35,
    use_fixed: bool = False,
):
    env = TrafficSignalEnv(max_steps=max_steps, arrival_rate=arrival_rate)

    if use_fixed:
        controller = FixedTimeController(green_ns=15, green_ew=15)
        agent = None
    else:
        if agent is None:
            agent = DQNAgent()
            agent.load(model_path)
            agent.epsilon = 0.0

    rewards, throughputs, waits = [], [], []

    for _ in range(episodes):
        state, _ = env.reset()
        total_r = 0.0
        done = False
        if use_fixed:
            controller = FixedTimeController(green_ns=15, green_ew=15)

        while not done:
            if use_fixed:
                action = controller.act(state)
            else:
                action = agent.select_action(state, explore=False)
            next_state, reward, terminated, truncated, info = env.step(action)
            done = terminated or truncated
            state = next_state
            total_r += reward

        rewards.append(total_r)
        throughputs.append(info["throughput"])
        waits.append(info["avg_wait"])

    return {
        "mean_reward": float(np.mean(rewards)),
        "mean_throughput": float(np.mean(throughputs)),
        "mean_avg_wait": float(np.mean(waits)),
        "std_reward": float(np.std(rewards)),
    }