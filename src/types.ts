export interface ScamAnalysis {
  mode: 'texte' | 'image' | 'audio';
  score_risque: number;
  niveau: 'sûr' | 'suspect' | 'arnaque';
  verdict: string;
  type_arnaque: 'phishing' | 'offre_emploi_frauduleuse' | 'virement_urgent' | 'deepfake_image' | 'deepfake_audio' | 'document_falsifie' | 'usurpation_identite' | 'loterie' | 'arnaque_romantique' | 'contenu_ia' | 'autre' | 'aucune';
  signaux: string[];
  analyse_ia: {
    probablite_ia: number;
    indices_visuels: string[];
    commentaire: string;
  };
  explication: string;
  conseils: string[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  input: string;
  analysis: ScamAnalysis;
  imageUrl?: string;
}
