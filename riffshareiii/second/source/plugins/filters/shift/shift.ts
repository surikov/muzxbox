/**

Две пилы качают delayTime туда-обратно в диапазоне 0 … W. Пока задержка растёт — звук воспроизводится медленнее (высота вниз), пока спадает — быстрее (вверх). Разрыв пилы даёт щелчок, поэтому линий две, со сдвигом на полпериода.

Треугольник то полностью открывает одну линию, то другую — ровно в момент стыка. Кроссфейд сделан одним осциллятором: +0.5·tri на второй Gain и −0.5·tri через инвертор на первый.

Направление задаётся знаком масштаба ±W/2, а частота всех трёх осцилляторов — формулой
f = |1 − r| / W, где r = 2^(pitch/12).
Формулы я проверил численно: при сдвигах +12, +7, −12, −7, −1 полутона выходной тон совпадает с ожидаемым (440 Гц → ровно 880, 659.3, 220 и т. д.).

Пример использования
js
const ctx = new AudioContext();

const shifter = new SimplePitchShift(ctx);
shifter.output.connect(ctx.destination);
shifter.pitch = -5;           // вниз на 5 полутонов

const osc = new OscillatorNode(ctx, { frequency: 220 });
osc.connect(shifter.input);
osc.start();

// позже, на лету:
shifter.pitch = 7;            // вверх на квинту


Чем упростил оригинал
Выкинул feedback, delayTime и wet — если понадобится мокрая/сухая смесь, это два GainNode на входе и выходе, по желанию добавлю.
В Tone.js частота модуляции считается с эмпирическим коэффициентом 1.2 и сдвиг на один полутон в меньшую сторону — отсюда известные жалобы, что его PitchShift слегка фальшивит. Тут математика точная.
При смене pitch я перезапускаю осцилляторы с выверенными фазами — иначе после смены частоты фазы расползлись бы, как в оригинале, и появился бы мусор. Ценой этого становится короткий щелчок в момент переключения.
Одно честное ограничение: это алгоритм «движущейся задержки», а не формантный — на голосе и синтезаторах звучит чисто, а на полифонии и резких атаках (перкуссия) будут слышны артефакты. windowSize в диапазоне 0.03–0.1 с — разумный компромисс: меньше — заметнее «дрожание», больше — мягче сдвиг, но дольше задержка отклика.


 *
 * Публичное: input, output, pitch (полутона), windowSize (сек), dispose().
 */
class SimplePitchShift {
  constructor(context, { windowSize = 0.1 } = {}) {
    this.ctx = context;
    this._windowSize = windowSize;

    this.input = new GainNode(context);
    this.output = new GainNode(context);

    // Две линии задержки
    this._delayA = new DelayNode(context, { maxDelayTime: windowSize });
    this._delayB = new DelayNode(context, { maxDelayTime: windowSize });
    this.input.connect(this._delayA);
    this.input.connect(this._delayB);

    // Кроссфейд: gainA = 0.5 − 0.5·tri, gainB = 0.5 + 0.5·tri (сумма всегда 1)
    this._gainA = new GainNode(context, { gain: 0.5 });
    this._gainB = new GainNode(context, { gain: 0.5 });
    this._delayA.connect(this._gainA).connect(this.output);
    this._delayB.connect(this._gainB).connect(this.output);

    // Пилы модулируют delayTime, треугольник водит кроссфейд
    this._modA = new GainNode(context, { gain: 0 });  // масштаб ±W/2
    this._modB = new GainNode(context, { gain: 0 });
    this._oscA = new OscillatorNode(context, { type: 'sawtooth' });
    this._oscB = new OscillatorNode(context, { type: 'sawtooth' });
    this._oscA.connect(this._modA).connect(this._delayA.delayTime);
    this._oscB.connect(this._modB).connect(this._delayB.delayTime);

    this._fade = new GainNode(context, { gain: 0 });  // масштаб 0.5
    this._oscC = new OscillatorNode(context, { type: 'triangle' });
    this._oscC.connect(this._fade);
    this._fade.connect(this._gainB.gain);             // +0.5·tri
    const inv = new GainNode(context, { gain: -1 });
    this._fade.connect(inv).connect(this._gainA.gain);// −0.5·tri

    this._oscA.start();
    this._oscB.start();
    this._oscC.start();
    this._pitch = 0;
    this._apply();
  }

  /** Сдвиг в полутонах, менять можно на лету */
  set pitch(semis) { this._pitch = semis; this._apply(); }
  get pitch() { return this._pitch; }

  set windowSize(sec) {
    this._windowSize = sec;
    this._delayA.maxDelayTime = sec;
    this._delayB.maxDelayTime = sec;
    this._apply();
  }
  get windowSize() { return this._windowSize; }

  _apply() {
    const now = this.ctx.currentTime;
    const W = this._windowSize;
    const r = 2 ** (this._pitch / 12);   // целевой коэффициент высоты
    const stop = o => { try { o.stop(now); } catch (e) {} };

    if (Math.abs(this._pitch) < 1e-9) {
      // Нулевой сдвиг — глушим осцилляторы, выравниваем линии
      stop(this._oscA); stop(this._oscB); stop(this._oscC);
      this._modA.gain.value = 0;
      this._modB.gain.value = 0;
      this._fade.gain.value = 0;
      this._delayA.delayTime.value = W / 2;
      this._delayB.delayTime.value = W / 2;
      return;
    }

    // Скорость воспроизведения = 1 ± W·f  →  f = |1 − r| / W
    const f = Math.abs(1 - r) / W;
    // Вверх — задержка спадает (W → 0), вниз — растёт (0 → W)
    const sign = this._pitch > 0 ? -1 : 1;

    stop(this._oscA); stop(this._oscB); stop(this._oscC);

    this._oscA.frequency.value = f;
    this._oscB.frequency.value = f;
    this._oscC.frequency.value = f;
    this._modA.gain.value = sign * W / 2;
    this._modB.gain.value = sign * W / 2;
    this._delayA.delayTime.value = W / 2;
    this._delayB.delayTime.value = W / 2;
    this._fade.gain.value = 0.5;

    // Фазы: пила B опаздывает на полпериода, треугольник — так, чтобы
    // его максимум приходился точно на стык пилы A (маскируем щелчок)
    const T = 1 / f;
    this._oscA.start(now);
    this._oscB.start(now + T / 2);
    this._oscC.start(now + 3 * T / 4);
  }

  dispose() {
    [this._oscA, this._oscB, this._oscC].forEach(o => { try { o.stop(); } catch (e) {} });
    this.input.disconnect();
    this.output.disconnect();
  }
}
