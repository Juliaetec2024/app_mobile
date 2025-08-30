import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Image, ScrollView, Pressable, Animated, Keyboard, Dimensions, Easing } from 'react-native';
import styles from './style';

const { width, height } = Dimensions.get('window');

export default function App() {
  const imagensDisponiveis = [
    { nome: "gatinho", src: require('./imagens/gatinho.png') },
    { nome: "gatucho", src: require('./imagens/gatucho.png') },
    { nome: "cachorrinho", src: require('./imagens/cachorrinho.png') },
    { nome: "sorridente", src: require('./imagens/sorridente.png') },
    { nome: "banguela", src: require('./imagens/banguela.png') },
    { nome: "pingu", src: require('./imagens/pingu.png') },
    { nome: "pandinhas", src: require('./imagens/pandinhas.png') },
    { nome: "lontradj", src: require('./imagens/lontradj.png') },
    { nome: "cativar", src: require('./imagens/cativar.png') },
    { nome: "corujita", src: require('./imagens/corujita.png') },
  ];

  const [nomeDigitado, setNomeDigitado] = useState("");
  const [imgAtual, setImgAtual] = useState(imagensDisponiveis[0].src);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [particulas, setParticulas] = useState([]);
  const bgAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bgAnim, { toValue: 1, duration: 5000, useNativeDriver: false, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(bgAnim, { toValue: 0, duration: 5000, useNativeDriver: false, easing: Easing.inOut(Easing.ease) }),
      ])
    ).start();
  }, []);

  const gerarParticulas = () => {
    const novas = Array.from({ length: 35 }).map(() => ({
      x: Math.random() * (width - 20),
      y: 0,
      cor: Math.random() > 0.5 ? '#FFF' : '#B89AFF',
      anim: new Animated.Value(0),
      offsetX: (Math.random() - 0.5) * 60,
      rotation: Math.random() * 360,
      duracao: 2000 + Math.random() * 1500,
    }));
    setParticulas(novas);

    novas.forEach(p => {
      Animated.timing(p.anim, {
        toValue: 1,
        duration: p.duracao,
        useNativeDriver: true,
      }).start();
    });
  };

  const mudarImagem = (imagem) => {
    setImgAtual(imagem);
    fadeAnim.setValue(0);
    Animated.spring(fadeAnim, { toValue: 1, friction: 5, useNativeDriver: true }).start();
    gerarParticulas();
  };

  const mostrarImagem = () => {
    const encontrada = imagensDisponiveis.find(
      item => item.nome.toLowerCase() === nomeDigitado.toLowerCase()
    );
    if (encontrada) {
      mudarImagem(encontrada.src);
      setNomeDigitado("");
      Keyboard.dismiss();
    } else {
      alert("Imagem não encontrada! Confira o nome.");
    }
  };

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#D9B3FF', '#E8C5FF'] 
  });

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColor }]}>   
      <View style={{ position: 'absolute', top: 0, left: 0, width: width, height: height, pointerEvents: 'none' }}>
        {particulas.map((p, i) => {
          const translateY = p.anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 300 + Math.random() * 150]
          });
          const translateX = p.anim.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0, p.offsetX, p.offsetX * 0.2]
          });
          const rotate = p.anim.interpolate({
            inputRange: [0, 1],
            outputRange: [`0deg`, `${p.rotation}deg`]
          });

          return (
            <Animated.View
              key={i}
              style={[
                styles.particula,
                {
                  backgroundColor: p.cor,
                  left: p.x,
                  top: p.y,
                  opacity: Animated.subtract(1, p.anim),
                  transform: [{ translateY }, { translateX }, { rotate }]
                }
              ]}
            />
          )
        })}
      </View>

      <Text style={styles.titulo}>Escolha a Imagem 🐱🐶🦉</Text>

      <TextInput
        style={styles.input}
        placeholder="Digite o nome da imagem"
        value={nomeDigitado}
        onChangeText={setNomeDigitado}
        onSubmitEditing={mostrarImagem}
      />

      <Pressable
        onPress={mostrarImagem}
        style={({ pressed }) => [
          styles.botao,
          {
            width: 180,
            alignItems: 'center',
            backgroundColor: pressed ? '#db72e2ff' : '#b89aff',
            transform: [{ scale: pressed ? 0.95 : 1.05 }],
            shadowColor: pressed ? '#fff' : '#d28bddff', 
            shadowOpacity: 0.7,
            shadowRadius: 10,
          }
        ]}
      >
        <Animated.Text style={styles.textoBotao}>Mostrar Imagem</Animated.Text>
      </Pressable>

      <Animated.Image
        source={imgAtual}
        style={[styles.imagem, { opacity: fadeAnim, transform: [{ scale: fadeAnim }] }]}
      />

      <Text style={styles.subtitulo}>Imagens Disponíveis:</Text>
      <ScrollView style={styles.lista}>
        {imagensDisponiveis.map((item, index) => {
          const miniScale = useRef(new Animated.Value(1)).current;
          const animMiniatura = () => {
            Animated.sequence([
              Animated.timing(miniScale, { toValue: 1.2, duration: 150, useNativeDriver: true }),
              Animated.timing(miniScale, { toValue: 1, duration: 150, useNativeDriver: true }),
            ]).start();
            mudarImagem(item.src);
          };
          return (
            <Pressable key={index} onPress={animMiniatura}>
              <Animated.View style={[styles.itemLista, { transform: [{ scale: miniScale }] }]}>
                <Image source={item.src} style={styles.imagemPequena} />
                <Text>{item.nome}</Text>
              </Animated.View>
            </Pressable>
          )
        })}
      </ScrollView>
    </Animated.View>
  );
}
