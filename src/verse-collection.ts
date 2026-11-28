import type { Verse, VerseCategory } from './verses';

type Passage = [id: string, ref: string, chapter: string, text: string, context: string, question: string];

const additional: Record<VerseCategory, Passage[]> = {
  Traurig: [
    ['psa-147-3', 'Psalm 147,3', 'PSA147', 'Er heilt, die zerbrochnes Herzens sind, und verbindet ihre Schmerzen.', 'Das Lied lobt Gott dafür, dass er sich den Menschen mit gebrochenem Herzen zuwendet.', 'Was könnte dich heute ein wenig trösten?'],
    ['mat-5-4', 'Matthäus 5,4', 'MAT005', 'Selig sind, die da Leid tragen; denn sie sollen getröstet werden.', 'Zu Beginn der Bergpredigt spricht Jesus Menschen Trost zu, die Leid tragen.', 'Wer darf heute wissen, wie es dir geht?'],
    ['psa-30-5', 'Psalm 30,5', 'PSA030', 'Denn sein Zorn währt einen Augenblick, und lebenslang seine Gnade; den Abend lang währt das Weinen, aber des Morgens ist Freude.', 'In diesem Danklied erinnert sich der Beter an eine Zeit der Not und an die Freude danach.', 'Worauf kannst du dich morgen freuen, auch wenn es etwas Kleines ist?'],
  ],
  Ängstlich: [
    ['psa-56-3', 'Psalm 56,3', 'PSA056', 'Wenn ich mich fürchte, so hoffe ich auf dich.', 'Der Beter spricht mitten in einer bedrohlichen Situation offen von seiner Furcht.', 'Wo findest du gerade Halt?'],
    ['psa-27-1', 'Psalm 27,1', 'PSA027', 'Ein Psalm Davids. Der HERR ist mein Licht und mein Heil; vor wem sollte ich mich fürchten! Der HERR ist meines Lebens Kraft; vor wem sollte mir grauen!', 'Der Psalm bringt Zuversicht und die Bitte um Gottes Nähe zusammen.', 'Was gibt dir heute ein wenig Mut?'],
  ],
  Überfordert: [
    ['1pe-5-7', '1. Petrus 5,7', '1PE005', 'Alle Sorge werfet auf ihn; denn er sorgt für euch.', 'Der Brief lädt seine Leserinnen und Leser ein, ihre Sorgen Gott anzuvertrauen.', 'Welche Sorge möchtest du für einen Augenblick abgeben?'],
    ['psa-55-22', 'Psalm 55,22', 'PSA055', 'Wirf dein Anliegen auf den HERRN; der wird dich versorgen und wird den Gerechten nicht ewiglich in Unruhe lassen.', 'Inmitten eines Klagegebets steht die Einladung, Gott die eigene Last anzuvertrauen.', 'Was musst du gerade nicht allein tragen?'],
    ['psa-46-1', 'Psalm 46,1', 'PSA046', 'Ein Lied der Kinder Korah, von der Jugend, vorzusingen. Gott ist unsre Zuversicht und Stärke. Eine Hilfe in den großen Nöten, die uns getroffen haben.', 'Das Lied erinnert die Gemeinde an Halt, während sie von grossen Veränderungen erzählt.', 'Was hilft dir, einmal in Ruhe durchzuatmen?'],
  ],
  Einsam: [
    ['heb-13-5', 'Hebräer 13,5', 'HEB013', 'Der Wandel sei ohne Geiz; und laßt euch genügen an dem, was da ist. Denn er hat gesagt: “Ich will dich nicht verlassen noch versäumen”;', 'Der Brief erinnert seine Gemeinde an die Verheissung, dass Gott sie begleitet.', 'Mit wem könntest du heute ein paar Worte wechseln?'],
    ['mat-28-20', 'Matthäus 28,20', 'MAT028', 'und lehret sie halten alles, was ich euch befohlen habe. Und siehe, ich bin bei euch alle Tage bis an der Welt Ende.', 'Am Ende des Evangeliums verspricht Jesus seinen Jüngern, bei ihnen zu bleiben.', 'Wann hast du dich zuletzt gut begleitet gefühlt?'],
    ['psa-139-10', 'Psalm 139,10', 'PSA139', 'so würde mich doch deine Hand daselbst führen und deine Rechte mich halten.', 'Der Beter stellt sich vor, an einen fernen Ort zu gehen. Auch dort erwartet er Gottes Gegenwart.', 'Welcher Ort oder welche Person gibt dir ein Gefühl von Nähe?'],
  ],
  Dankbar: [
    ['psa-118-24', 'Psalm 118,24', 'PSA118', 'Dies ist der Tag, den der HERR macht; lasset uns freuen und fröhlich darinnen sein.', 'Der Vers gehört zu einem Danklied, das zu gemeinsamer Freude einlädt.', 'Was hat dir heute Freude gemacht?'],
    ['1th-5-18', '1. Thessalonicher 5,18', '1TH005', 'seid dankbar in allen Dingen; denn das ist der Wille Gottes in Christo Jesu an euch.', 'Gegen Ende des Briefes nennt Paulus Dankbarkeit zusammen mit Gebet und Freude.', 'Für welche kleine Geste bist du dankbar?'],
    ['psa-107-1', 'Psalm 107,1', 'PSA107', 'Danket dem HERRN; denn er ist freundlich, und seine Güte währet ewiglich.', 'Der Psalm beginnt mit einem Dank und erzählt danach von Menschen, die Hilfe erfahren haben.', 'Wer hat dir in letzter Zeit geholfen?'],
  ],
  Hoffnungsvoll: [
    ['rom-12-12', 'Römer 12,12', 'ROM012', 'Seid fröhlich in Hoffnung, geduldig in Trübsal, haltet an am Gebet.', 'Paulus gibt der Gemeinde kurze Impulse dafür, wie Menschen einander im Glauben begleiten können.', 'Was lässt dich heute zuversichtlich nach vorn schauen?'],
    ['psa-31-24', 'Psalm 31,24', 'PSA031', 'Seid getrost und unverzagt, alle, die ihr des HERRN harret!', 'Der Psalm endet nach Klage und Dank mit einer Ermutigung an andere.', 'Mit wem magst du ein bisschen Zuversicht teilen?'],
    ['rom-8-25', 'Römer 8,25', 'ROM008', 'So wir aber des hoffen, das wir nicht sehen, so warten wir sein durch Geduld.', 'Paulus beschreibt Hoffnung als ein geduldiges Warten auf etwas, das noch unsichtbar ist.', 'Was darf in deinem Leben gerade Zeit brauchen?'],
  ],
};

export const moreVerses = Object.entries(additional).flatMap(([category, passages]) =>
  passages.map(([id, ref, chapter, text, context, question]): Verse =>
    ({ category: category as VerseCategory, id, ref, chapter, text, context, question })));
