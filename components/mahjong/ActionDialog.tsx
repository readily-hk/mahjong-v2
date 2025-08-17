import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import MahjongTile from './MahjongTile';

export default function ActionDialog({ 
  actions, 
  discardedTile, 
  onAction, 
  onSkip 
}) {
  if (!actions || actions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        transition={{ type: 'spring', damping: 15, stiffness: 200 }}
      >
        <Card className="bg-slate-800 border-amber-400 border-2 shadow-2xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-white text-xl flex items-center justify-center gap-2">
              <span>可以</span>
              <div className="scale-75">
                <MahjongTile tile={discardedTile} size="small" disabled />
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {actions.map((action, index) => (
              <div key={index} className="space-y-2">
                {action.type === 'chow' && action.options ? (
                  action.options.map((chowOption, optionIndex) => (
                    <Button
                      key={optionIndex}
                      onClick={() => onAction('chow', chowOption)}
                      className="w-full bg-green-600 hover:bg-green-500 text-white flex items-center gap-2 py-3"
                    >
                      <span>吃</span>
                      <div className="flex gap-1">
                        {chowOption.map((tile, tileIndex) => (
                          <div key={tileIndex} className="scale-50">
                            <MahjongTile tile={tile} size="small" disabled />
                          </div>
                        ))}
                      </div>
                    </Button>
                  ))
                ) : (
                  <Button
                    onClick={() => onAction(action.type)}
                    className={`w-full text-white py-3 ${
                      action.type === 'pong' ? 'bg-blue-600 hover:bg-blue-500' :
                      action.type === 'kong' ? 'bg-red-600 hover:bg-red-500' :
                      'bg-green-600 hover:bg-green-500'
                    }`}
                  >
                    {action.type === 'pong' ? '碰' : action.type === 'kong' ? '槓' : '吃'}
                  </Button>
                )}
              </div>
            ))}
            
            <Button
              onClick={onSkip}
              variant="outline"
              className="w-full border-gray-400 text-gray-300 hover:bg-gray-700 mt-4"
            >
              跳過
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}