import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import styles from '../CSS/CalculoIntegral.module.css';

const SIMBOLOS= {
        flecha: '\u2192',
        infinito:  '\u221E',
        delta:  '\u0394',
        sumatoria: '\u2211',
        integral: '\u222B',
        aprox: '\u2248',
        alCuadrado: '\u00B2',
        alCubo: '\u00B3',
    };

    const EJEMPLOS = [
        {   
            etiqueta: `x${SIMBOLOS.alCuadrado} + 6x + 8 en [-2, 5]`, 
            fx: `x${SIMBOLOS.alCuadrado} + 6x + 8`, 
            a: '-2', 
            b: '5'},
        {
            etiqueta: `3x${SIMBOLOS.alCuadrado} + 6x + 8`,
            fx: `3x${SIMBOLOS.alCuadrado} - 2x + 5`,
            a: '1',
            b: '4',
        },
        {
            etiqueta: '4x + 2 en [0, 3]',
            fx: '4x + 2',
            a: '0',
            b: '3',
        },
    ];

    function mcd(a, b){
        let x = Math.abs(a);
        let y = Math.abs(b);
        while (y !== 0) {
            const temp = y;
            y = x % y;
            x = temp;
        }
        return x || 1;
    }
    function formatearFraccion(num, den = 1){
        if(Math.abs(num) < 1e-10) return '0';
        const decNum = (num.toString().split(' ')[1] || '').length;
        const decDen = (den.toString().split(' ')[1] || '').length;
        const factor = Math.pow(10, Math.max(decNum, decDen));

        let n = Math.round(num * factor);
        let d = Math.round(den * factor);

        if(d < 0){
            n = -n;
            d = -d;
        }

        const divisor = mcd(n, d);
        n /= divisor;
        d /= divisor;

        return d === 1 ? `${n}` : `${n}/${d}`;
    }
    function formatearTermino (coef, sufijo, esPrimero = false){
        if (Math.abs(coef) < 1e-10) return '';
        const signo = coef < 0 ? (esPrimero ? '-' : '-') : esPrimero ? '' : ' + ';
        const absVal = Math.abs(coef);
        const numStr = sufijo && absVal === 1 ? '' : formatearFraccion(absVal, 1);
        return `${signo}${numStr}${sufijo}`;
    }
    function parsearPolinomio(texto){
        const limpio = texto
            .replace(/\s+/g, '')
            .replace(/\u00B2/g, '^2')
            .replace(/\u00B3/g, '^3')
            .toLowerCase();
        if (!limpio) {
            return { error: 'Ingresa una funcion polinomica f(x).' };
        }
        if (/[^0-9x^+\-.]/.test(limpio)) {
            return { error: `Usa unicamente terminos polinomicos (ej. x${SIMBOLOS.alCuadrado} + 6x + 8).` };
        }

        const conSignos = limpio.replace(/(?!^)-/g, '+-');
        const partes = conSignos.split('+').filter(Boolean);

        let c2 = 0;
        let c1 = 0;
        let c0 = 0;

        for (const parte of partes) {
            if(!parte.includes('x')) {
                const val = parseFloat(parte);
                if (isNaN(val)) return { error: `Termino no valido: "${parte}".` };
                c0 += val;
            } else if (parte.includes('x^2', '')){
                const coefStr = parte.replace('x^2', '');
                const val = coefStr === '' ? 1 : coefStr === '-' ? -1 : parseFloat(coefStr);
                if (isNaN(val)) return { error: `Coeficiente no valido en "${parte}".` };
                c2 += val;
            } else if (!parte.includes('^')) {
                const coefStr = parte.replace('x', '');
                const val = coefStr === '' ? 1 : coefStr === '-' ? -1 : parseFloat(coefStr);
                if (isNaN(val)) return { error: `Coeficiente no valido en "${parte}".` };
                c1 += val;
            } else {
                return { error: `Solo se admiten funciones polinomicas de hasta grado 2 (x${SIMBOLOS.alCuadrado}).` };
            }
        }
        return {c2, c1, c0};
    }
    function resolverIntegralRiemann(fxTextoInput, aInput, bInput){
        const polinomio = parsearPolinomio(fxTextoInput);
        if (polinomio.error) return null;

        const a = parseFloat(aInput);
        const b = parseFloat(bInput);
        if (isNaN(a) || isNaN(b) || b <= a) return null;

        const { c2, c1, c0} = polinomio;
        const d = b - a;

        const K0 = c0 + c1 * a + c2 * a * a;
        const M1 = c1 + 2 * c2 * a;
        const M2 = c2;

        const T0 = K0 * d;
        const T1 = M1 * d * d;
        const T2 = M2 * d * d * d;

        const terminosFx = [
            {coef: c2, suf: `x${SIMBOLOS.alCuadrado}` },
            {coef: c1, suf: 'x'},
            {coef: c0, suf: ''},
        ].filter((t) => Math.abs(t.coef) > 1e-10);

        const fxTexto = 
            terminosFx.length > 0
            ? terminosFx.map((t, i) => formatearTermino(t.coef, t.suf, i === 0)).join('')
            : '0';
        const dStr = formatearFraccion(d, 1);
        const xkTexto = `${a} + ${dStr}k/n`;

        const sustitucionPartes = 
            terminosFx.length > 0
            ? terminosFx
                .map((t, i) => {
                    const coefStr = formatearTermino(t.coef, '', i === 0);
                    const pot = t.suf.replace('x', '');
                    return t.suf ? `${coefStr}(${xkTexto})${pot}` : coefStr;
                })
                .join('')
            : '0';

        const terminosFxk = [
            {val: M2 * d * d, potK: `k${SIMBOLOS.alCuadrado}`, potN: `n${SIMBOLOS.alCuadrado}` },
            {val: M1 * d, potK: 'k', potN: 'n'},
            {val: K0, potK: '', potN: '' },
        ].filter((t) => Math.abs(t.val) > 1e-10);

        const fxkExpandido = 
            terminosFxk.length > 0
                ? terminosFxk 
                    .map((t, i) => {
                        const signo = t.val < 0 ? (i === 0 ? '-' : ' - ') : i === 0 ? '' : ' + ';
                        const frac = formatearFraccion(Math.abs(t.val), 1);
                        return t.potN ? `${signo}${frac}${t.potK}/${t.potN}` : `${signo}${frac}`;
                    })
                    .join('')
                : '0';

        const terminosProducto = [
            {val: T2, potK: `k${SIMBOLOS.alCuadrado}`, potN: `n${SIMBOLOS.alCubo}` },
            {val: T1, potK: 'k', potN: `n${SIMBOLOS.alCuadrado}` },
            {val: T0, potK: '', potN: 'n'},
        ].filter((t) => Math.abs(t.val) > 1e-10);

        const productoDx = 
            terminosProducto.length > 0
                ? terminosProducto
                    .map((t, i) => {
                        const signo = t.val < 0 ? (i === 0 ? '-' : ' - ') : i === 0 ? '' : ' + ';
                        const frac = formatearFraccion(Math.abs(t.val), 1);
                        return `${signo}${frac}${t.potK}/${t.potN}`;
                    })
                    .join('')
                : '0';

        const paso4Expresion =
            terminosProducto.length > 0
                ? terminosProducto
                    .map((t, i) => {
                        const signo = t.val < 0 ? (i === 0 ? '-' : ' - ') : i === 0 ? '' : ' + ';
                        const frac = formatearFraccion(Math.abs(t.val), 1);
                        const cuerpo = t.potK || '1';
                        return `${signo}(${frac}/${t.potN}) ${SIMBOLOS.sumatoria} ${cuerpo}`;
                    })
                    .join('')
                : '0';
        
        const identidades = {
            [`k${SIMBOLOS.alCuadrado}`]: 'n(n+1)(2n+1)/6',
            k: 'n(n+1)/2',
            '': 'n',
        };

        const paso5Expresion = 
            terminosProducto.length > 0
                ? terminosProducto
                    .map((t, i) => {
                        const signo = t.val < 0 ? (i ===  0 ? '-' : ' - ') : i === 0 ? '' : ' + ';
                        const frac = formatearFraccion(Math.abs(t.val), 1);
                        return `${signo}(${frac}/${t.potN}) * ${identidades[t.potK]}`;
                    })
                    .join('')
                : '0';
        
        const constantes = [];
        const residuales = [];

        if (Math.abs(T2) > 1e-10) {
            constantes.push({ num: T2, den: 3});
            residuales.push({ num: T2, den: 2, nPot: 'n'});
            residuales.push({ num: T2, den: 6, nPot: `n${SIMBOLOS.alCuadrado}` });
        }
        if (Math.abs(T1) > 1e-10) {
            constantes.push({num: T1, den: 2})
            residuales.push({num: T1, den: 2, nPot: 'n' });
        }
        if (Math.abs(T0) > 1e-10) {
            constantes.push({ num: T0, den: 1 });
        }

        const textoConstantes =
            constantes.length > 0
                ? constantes
                    .map((c, i) => {
                        const signo = c.num < 0 ? (i === 0 ? '-' : ' - ') : i === 0 ? '' : ' + ';
                        return `${signo}${formatearFraccion(Math.abs(c.num), c.den)}`;
                    })
                    .join('')
                : '0';
        
        const textoResiduales = residuales
            .map((r) => {
                const signo = r.num < 0 ? ' - ' : ' + ';
                const numStr = formatearFraccion(Math.abs(r.num), 1);
                const denStr = r.den === 1 ? r.nPot : `(${r.den}${r.nPot})`;
                return `${signo}${numStr}/${denStr}`;
            })
            .join('');

        const resultadoFraccion = formatearFraccion(2 * T2 + 3 * T1 + 6 * T0, 6);
        const resultadoDecimal =  (T2 / 3 + T1 / 2 + T0).toFixed(4);

        return {
            a,b,
            fxTexto,
            dStr,
            xkTexto,
            sustitucionPartes,
            fxkExpandido,
            productoDx,
            paso4Expresion,
            paso5Expresion,
            textoConstantes,
            textoResiduales,
            resultadoFraccion,
            resultadoDecimal,
        };
    }

    export default function CalculoIntegral() {
        const [funcionInput, setFuncionInput] = useState(`x${SIMBOLOS.alCuadrado} + 6x + 8`);
        const [limiteAInput, setLimiteAInput] = useState('-2');
        const [limiteBInput, setLimiteBInput] = useState('5');
        const [resultadoCalculado, setResultadoCalculado] = useState(() =>
            resolverIntegralRiemann(`x${SIMBOLOS.alCuadrado} + 6x + 8`, '-2', '5')
    );

    const inputFxRef = useRef(null);

    const polinomioCheck = parsearPolinomio(funcionInput);
    const aNum = parseFloat(limiteAInput);
    const bNum = parseFloat(limiteBInput);

    const errorFuncion = funcionInput.trim() === '' ? '' : polinomioCheck.error || '';
    const errorLimites = 
        limiteAInput.trim() === '' || limiteBInput.trim() === ''
        ? ''
        : isNaN(aNum) || isNaN(bNum)
        ? 'Los limites a y b deben ser numero reales validos.'
        : bNum <= aNum
        ? 'El limite superior (b) debe ser mayor que el inferior (a).'
        : '';

    const camposCompletos = 
        funcionInput.trim() !== '' && limiteAInput.trim() !== '' && limiteBInput.trim() !== '';
    const tieneErrores = Boolean(errorFuncion || errorLimites);

    const handleInsertarCuadrado = () => {
        const input = inputFxRef.current;
        if (!input) {
            setFuncionInput((prev) => {
                const textoInsertar = /x$/i.test(prev)
                    ? SIMBOLOS.alCuadrado
                    : `x${SIMBOLOS.alCuadrado}`;
                return `${prev}${textoInsertar}`;
            });
            return;
        }
        const inicio = input.selectionStart ?? funcionInput.length;
        const fin = input.selectionEnd ?? funcionInput.length;
        const antes = funcionInput.slice(0, inicio);
        const despues = funcionInput.slice(fin);

        const textoInsertar = /x$/i.test(antes)
            ? SIMBOLOS.alCuadrado
            : `x${SIMBOLOS.alCuadrado}`;

        const nuevoValor = `${antes}${textoInsertar}${despues}`;
        setFuncionInput(nuevoValor);

        requestAnimationFrame(() => {
            input.focus();
            const nuevaPosicion = inicio + textoInsertar.length;
            input.setSelectionRange(nuevaPosicion, nuevaPosicion);
        });
    };

    const handleCalcular = (e) => {
        e.preventDefault();
        if (!camposCompletos || tieneErrores) {
            setResultadoCalculado(null);
            return;
        }
        setResultadoCalculado(resolverIntegralRiemann(funcionInput, limiteAInput, limiteBInput));
    };

    const handleSeleccionarEjemplo = (ej) => {
        setFuncionInput(ej.fx);
        setLimiteAInput(ej.a);
        setLimiteBInput(ej.b);
        setResultadoCalculado(resolverIntegralRiemann(ej. fx, ej.a, ej.b));
    };

    const handleLimpiar = () => {
        setFuncionInput('');
        setLimiteAInput('');
        setLimiteBInput('');
        setResultadoCalculado(null);
        if (inputFxRef.current) {
            inputFxRef.current.focus();
        }
    };



    return(
        <div className={styles.ccontainer}>
            <div className={styles.badgeSuperior}>
                <span>CALCULO INTEGRAL</span>
            </div>
            <h1>SIMULACIÓN DE UNA INTEGRAL DEFINIDA</h1>
            <p className={styles.subtitulo}>
                Sumas de Riemann por el extremo derecho al limite (n {SIMBOLOS.felcha} {SIMBOLOS.infinito})
            </p>
            <p className={styles.subtituloSecundario}>
                Procedimiento algebraico paso a padso 
            </p>

            {/*Panel de parametros de entrada*/}
            <form className={styles.panelEntrada} onSubmit={handleCalcular}>
                <h2 className={styles.tituloPanel}>PARAMETROS DE ENTRADA</h2>

                <div className={styles.filaEjemplos}>
                    <span className={styles.etiquetaEjemplos}>Ejemplos:</span>
                    <div className={styles.grupoEjemplos}>
                        {EJEMPLOS.map((ej) => (
                            <button
                                key={ej.etiqueta}
                                type="button"
                                className={styles.btnEjemplo}
                                onClick={() => handleSeleccionarEjemplo(ej)}
                            >
                                {ej.etiqueta}
                            </button>
                        ))}
                    </div>
                </div>

                <hr className={styles.divisor}/>

                <div className={styles.campoGrupo}>
                    <label htmlFor="input-fx">Funcion polinomica f(x)</label>
                    <div className={styles.filaInputFx}>
                        <input 
                        ref={inputFxRef}
                        id="input-fx"
                        type="text" 
                        value={funcionInput}
                        onChange={(e) => setFuncionInput(e.target.value)}
                        placeholder={`Ej. x${SIMBOLOS.alCuadrado} + 6x + 8`}
                        className={`${styles.inputControl} ${errorFuncion ? styles.inputError : ''}`}
                        />
                        <button
                            type="button"
                            className={styles.btnPotencia}
                            onClick={handleInsertarCuadrado}
                            title={`Insertar x${SIMBOLOS.alCuadrado} junto al termino actual`}
                        >
                            x{SIMBOLOS.alCuadrado}
                        </button>
                    </div>
                    {errorFuncion && <span className={styles.textoError}>{errorFuncion}</span>}
                </div>

                <div className={styles.gridLimites}>
                    <div className={styles.campoGrupo}>
                        <label htmlFor="input-a">Limite inferior (a)</label>
                        <input 
                        id="input-a"
                        type="number"
                        step="any"
                        value={limiteAInput}
                        onChange={(e) => setLimiteAInput(e.target.value)}
                        placeholder="-2"
                        className={styles.inputControl} 
                        />
                    </div>

                    <div className={styles.campoGrupo}>
                        <label htmlFor="input-b">Limite superior (b)</label>
                        <input 
                        id="input-b"
                        type="number"
                        step="any"
                        value={limiteBInput}
                        onChange={(e) => setLimiteBInput(e.target.value)}
                        placeholder="5"
                        className={`${styles.inputControl} ${errorLimites ? styles.inputError : ''}`} 
                        />
                        {errorLimites && <span className={styles.textoError}>{errorLimites}</span>}
                    </div>
                </div>

                <p className={styles.notaSimbolica}>
                    Nota: n se gestionar simbolicamente durante el procedimiento hasta evaluar el limite n{' '}
                    {SIMBOLOS.flecha} {SIMBOLOS.infinito}.
                </p>

                <div className={styles.barraAcciones}>
                    <div className={styles.accionesIzquierda}>
                        <button
                            type="submit"
                            className={`${styles.btnCalcular} ${
                                !camposCompletos || tieneErrores ? styles.btnCalcularDeshabilitado : ''
                            }`}
                        >
                            Calcular integral
                        </button>
                        <button type="button" className={styles.btnLimpiar} onClick={handleLimpiar}>
                            Limpiar
                        </button>
                    </div>
                    <Link to="/" className={styles.linkMenu}>
                        <button type="button" className={styles.btnMenu}>
                            &larr; Menu de simuladores
                        </button>
                    </Link>
                </div>
            </form>

            {/* Area de resultados */}
            {tieneErrores || !resultadoCalculado ? (
                <div className={styles.tarjetaEstado}>
                    <span className={styles.iconoSigma}>{SIMBOLOS.sumatoria}</span>
                    <h3>{tieneErrores ? 'Corrige los datos para cotinuar' : 'Ingresa los datos para calcular'}</h3>
                    <p>Se mostraran los siete pasos y el resultado exacto al calcular una integral valida.</p>
                </div>
            ) : (
                <div className={styles.listaPasos}>
                    {/*PASO 1*/}
                    <div className={styles.tarjetaPaso}>
                        <div className={styles.cabeceraPaso}>
                            <span className={styles.pildoraPaso}>PASO 1</span>
                            <span className={styles.tituloPaso}>PLANTEAMIENTO y {SIMBOLOS.delta}x SIMBOLICO</span>
                        </div>
                        <div className={styles.cajaFormula}>
                            <p>
                                {SIMBOLOS.delta}x = ({resultadoCalculado.b} - ({resultadoCalculado.a}))/n = {' '}
                                {resultadoCalculado.dStr}/n
                            </p>
                        </div>
                    </div>
                    {/*PASO 2 */}
                    <div className={styles.tarjetaPaso}>
                        <div className={styles.cabeceraPaso}>
                            <span className={styles.pildoraPaso}>PASO 2</span>
                            <span className={styles.tituloPaso}>SUSTITUCION EN f(a + k{SIMBOLOS.delta}x)</span>
                        </div>
                        <div className={styles.cajaFormula}>
                            <p>
                                x<sub>k</sub> = {resultadoCalculado.xkTexto}
                            </p>
                            <p>
                                f(x<sub>k</sub>) = {resultadoCalculado.sustitucionPartes}
                            </p>
                        </div>
                    </div>
                    {/*PASO 3 */}
                    <div className={styles.tarjetaPaso}>
                        <div className={styles.cabeceraPaso}>
                            <span className={styles.pildoraPaso}>PASO 3</span>
                            <span className={styles.tituloPaso}>
                                DESARROLLO ALGEBRAICO Y PRODUCTO POR {SIMBOLOS.delta}x
                            </span>
                        </div>
                        <div className={styles.cajaFormula}>
                            <p>
                                f(x<sub>k</sub>) = {resultadoCalculado.fxkExpandido}
                            </p>
                            <p>
                                f(x<sub>k</sub>) * {SIMBOLOS.delta}x = {resultadoCalculado.productoDx}
                            </p>
                        </div>
                    </div>
                    {/*paso 4 */}
                    <div className={styles.tarjetaPaso}>
                        <div className={styles.cabeceraPaso}>
                            <span className={styles.pildoraPaso}>PASO 4</span>
                            <span className={styles.tituloPaso}>SEPARACION DE SUMATORIAS</span>
                        </div>
                        <div className={styles.cajaFormula}>
                            <p>
                                S<sub>n</sub> = {resultadoCalculado.paso4Expresion}
                            </p>
                            <p className={styles.rangoK}>k = 1, 2, ..., n</p>
                        </div>
                    </div>
                    {/* PASO 5 */}
                    <div className={styles.tarjetaPaso}>
                        <div className={styles.cabeceraPaso}>
                            <span className={styles.pildoraPaso}>PASO 5</span>
                            <span className={styles.tituloPaso}>APLICACION DE FORMULAS DE SUMATORIAS</span>
                        </div>
                        <div className={styles.cajaFormula}>
                            <p className={styles.subtituloIdentidades}>Identidades de sumatorias</p>
                            <p>
                                {SIMBOLOS.sumatoria} 1 = n; {SIMBOLOS.sumatoria} k = n(n + 1)/2
                            </p>
                            <p>
                                {SIMBOLOS.sumatoria} k{SIMBOLOS.cuadrado} = n(n + 1)(2n + 1)/6
                            </p>
                            <p className={styles.ecuacionSustituida}>
                                S<sub>n</sub> = {resultadoCalculado.paso5Expresion}
                            </p>
                        </div>
                    </div>
                    {/* PASO 6 */}
                    <div className={styles.tarjetaPaso}>
                        <div className={styles.cabeceraPaso}>
                            <span className={styles.pildoraPaso}>PASO 6</span>
                            <span className={styles.tituloPaso}>DIVISION ENTRE POTENCIAS DE n</span>
                        </div>
                        <div className={styles.cajaFormula}>
                            <p>
                                S<sub>n</sub> = {resultadoCalculado.textoConstantes}
                                {resultadoCalculado.textoResiduales}
                            </p>
                         </div>
                    </div>
                    {/*PASO 7*/}
                    <div className={`${styles.tarjetaPaso} ${styles.tarjetaPasoFinal}`}>
                        <div className={styles.cabeceraPaso}>
                            <span className={`${styles.pildoraPaso} ${styles.pildoraFinal}`}>PASO 7</span>
                            <span className={`${styles.tituloPaso} ${styles.tituloFinal}`}>
                                EVALUACION DEL LIMITE (n {SIMBOLOS.flecha} {SIMBOLOS.infinito} Y RESULTADO EXACTO)
                            </span>
                        </div>
                        <div className={styles.cajaFormula}>
                            <p className={styles.lineaLimite}>
                                lim n{SIMBOLOS.flecha}
                                {SIMBOLOS.infinito} [{resultadoCalculado.textoConstantes}
                                {resultadoCalculado.textoResiduales && (
                                    <del className={styles.tachado}>{resultadoCalculado.textoResiduales}</del>
                                )}{' '}
                                ] = {resultadoCalculado.resultadoFraccion}
                            </p>
                            <p className={styles.resultadoDestacado}>
                                Resultado: {resultadoCalculado.resultadoFraccion} {SIMBOLOS.aprox}{' '}
                                {resultadoCalculado.resultadoDecimal}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}