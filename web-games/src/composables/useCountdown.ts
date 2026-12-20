import { onBeforeUnmount, onMounted, ref } from "vue";

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  finished: boolean;
}

function diffTo(target: string): Countdown {
  const targetMs = new Date(target).getTime();
  const delta = targetMs - Date.now();
  if (Number.isNaN(targetMs) || delta <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true };
  }
  const total = Math.floor(delta / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    finished: false,
  };
}

/** 实时倒计时：服务端只算一次，客户端每秒刷新 */
export function useCountdown(target: string) {
  const remaining = ref<Countdown>(diffTo(target));
  let timer: ReturnType<typeof setInterval> | null = null;

  onMounted(() => {
    remaining.value = diffTo(target);
    timer = setInterval(() => {
      remaining.value = diffTo(target);
      if (remaining.value.finished && timer) {
        clearInterval(timer);
        timer = null;
      }
    }, 1000);
  });

  onBeforeUnmount(() => {
    if (timer) clearInterval(timer);
  });

  return { remaining };
}
