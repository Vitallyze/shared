import { describe, expect, it } from 'vitest';
import { detectLanguage } from './detect';

describe('idioma: detecção pelo texto', () => {
  it.each([
    ['Olá, vocês têm quarto disponível para o feriado? Quanto fica a diária?', 'pt'],
    ['Bom dia! Gostaria de saber se o café da manhã está incluso.', 'pt'],
    ['Hi! Do you have a room available for next weekend? How much is it per night?', 'en'],
    ['Thank you so much, see you tomorrow', 'en'],
    ['Hola, ¿tienen habitación para dos personas el próximo fin de semana?', 'es'],
    ['Buenas noches, quería saber cuánto cuesta la habitación con desayuno', 'es'],
    ['Muchas gracias por la ayuda', 'es'],
    ['Muito obrigado pela ajuda', 'pt'],
    // check-in é usado em português: não pode virar inglês por causa de "check".
    ['Que horas é o check-in?', 'pt'],
    ['Posso fazer o check-in às 22h?', 'pt'],
    ['¿A qué hora es el check-in?', 'es'],
  ])('%s → %s', (text, lang) => {
    expect(detectLanguage(text)?.language).toBe(lang);
  });

  it('texto curto ou sem palavra conhecida não decide (número, emoji, "ok")', () => {
    expect(detectLanguage('1')).toBeNull();
    expect(detectLanguage('👍')).toBeNull();
    expect(detectLanguage('ok')).toBeNull();
    expect(detectLanguage('Pousada Mar Azul')).toBeNull();
  });

  it('marcas da escrita decidem entre português e espanhol (ç/ão x ñ/¿)', () => {
    expect(detectLanguage('Reserva para o mês que vem, por favor, com café')?.language).toBe('pt');
    expect(detectLanguage('¿Reserva para el mes que viene, por favor?')?.language).toBe('es');
  });
});

describe('idioma: reconhecimento dos idiomas que ainda não atendemos', () => {
  it.each([
    ['Bonjour, avez-vous une chambre pour deux nuits ?', 'fr'],
    ['Je voudrais réserver une chambre, merci beaucoup', 'fr'],
    ['Guten Tag, haben Sie ein Zimmer für zwei Nächte?', 'de'],
    ['Ich möchte ein Zimmer mit Frühstück, vielen Dank', 'de'],
    ['Buongiorno, avete una camera per due notti?', 'it'],
    ['Vorrei prenotare una camera con colazione, grazie', 'it'],
    ['שלום, יש לכם חדר פנוי לשני לילות?', 'he'],
    ['Goedemorgen, hebben jullie een kamer voor twee nachten?', 'nl'],
    ['Ik wil graag een kamer met ontbijt, bedankt', 'nl'],
  ])('%s → %s', (text, lang) => {
    expect(detectLanguage(text)?.language).toBe(lang);
  });

  it('uma palavra solta de idioma não atendido não decide, para não virar a conversa de quem fala português', () => {
    expect(detectLanguage('merci')).toBeNull();
    expect(detectLanguage('danke')).toBeNull();
    expect(detectLanguage('grazie')).toBeNull();
    expect(detectLanguage('Merci, obrigado pela ajuda')?.language).toBe('pt');
  });

  it.each([
    ['Tô com sono, posso chegar amanhã de manhã?', 'pt'],
    ['Queria saber o preço das suítes com vista para o mar', 'pt'],
    ['Quero uma reserva para o carnaval, somos dois adultos', 'pt'],
    ['Do you have a van from the airport to the hotel?', 'en'],
    ['Quisiera una habitación con vista al mar, por favor', 'es'],
  ])('não muda quem já era atendido: %s → %s', (text, lang) => {
    expect(detectLanguage(text)?.language).toBe(lang);
  });
});
